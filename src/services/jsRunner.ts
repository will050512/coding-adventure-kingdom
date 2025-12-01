import type { CodeExecutionResult, Language, TestCase, TestCaseResult } from '@/types';

const TIMEOUT_MS = 5000; // 5 秒超時

/**
 * JavaScript 執行器
 * 使用 Web Worker 在沙箱環境中執行用戶程式碼
 */

// 建立 Web Worker
function createWorker(): Worker {
  const workerCode = `
    let consoleOutput = [];
    let scheduledCallbacks = [];
    
    // 攔截 console.log
    const originalConsole = console.log;
    console.log = (...args) => {
      consoleOutput.push(args.map(arg => {
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return String(arg);
          }
        }
        return String(arg);
      }).join(' '));
    };
    
    // 模擬 setTimeout - 立即執行回調以支援同步測試
    const mockSetTimeout = (callback, delay) => {
      scheduledCallbacks.push(callback);
      return scheduledCallbacks.length;
    };
    
    // 模擬 setInterval - 禁用以避免無限迴圈
    const mockSetInterval = () => {
      console.log('setInterval 在此環境中被禁用');
      return 0;
    };
    
    // 模擬 clearTimeout/clearInterval
    const mockClear = () => {};
    
    self.onmessage = async (event) => {
      const { id, code, input } = event.data;
      consoleOutput = [];
      scheduledCallbacks = [];
      
      try {
        // 建立安全的執行環境
        const safeGlobals = {
          console: { log: console.log },
          Math,
          Date,
          Array,
          Object,
          String,
          Number,
          Boolean,
          JSON,
          parseInt,
          parseFloat,
          isNaN,
          isFinite,
          encodeURI,
          decodeURI,
          encodeURIComponent,
          decodeURIComponent,
          // 模擬非同步 API
          setTimeout: mockSetTimeout,
          setInterval: mockSetInterval,
          clearTimeout: mockClear,
          clearInterval: mockClear,
          // Promise 支援
          Promise,
        };
        
        // 如果有輸入，設定為全域變數
        if (input !== undefined) {
          safeGlobals.input = input;
        }
        
        const keys = Object.keys(safeGlobals);
        const values = Object.values(safeGlobals);
        
        // 使用 AsyncFunction 支援 async/await
        const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
        const fn = new AsyncFunction(...keys, code);
        let result = await fn(...values);
        
        // 執行所有排程的回調（模擬 setTimeout 行為）
        for (const callback of scheduledCallbacks) {
          if (typeof callback === 'function') {
            await callback();
          }
        }
        
        // 等待微任務完成（支援 Promise.then）
        await new Promise(resolve => setTimeout(resolve, 0));
        
        self.postMessage({
          id,
          success: true,
          result: result !== undefined ? String(result) : undefined,
          output: consoleOutput.join('\\n'),
        });
      } catch (error) {
        self.postMessage({
          id,
          success: false,
          error: error.message,
          output: consoleOutput.join('\\n'),
        });
      }
    };
  `;

  const blob = new Blob([workerCode], { type: 'application/javascript' });
  return new Worker(URL.createObjectURL(blob));
}

let worker: Worker | null = null;
let messageId = 0;
const pendingMessages = new Map<number, {
  resolve: (result: { success: boolean; result?: string; output: string; error?: string }) => void;
  reject: (error: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
}>();

function getWorker(): Worker {
  if (!worker) {
    worker = createWorker();
    worker.onmessage = (event) => {
      const { id, success, result, output, error } = event.data;
      const pending = pendingMessages.get(id);
      if (pending) {
        clearTimeout(pending.timeout);
        pendingMessages.delete(id);
        pending.resolve({ success, result, output, error });
      }
    };
    worker.onerror = (error) => {
      console.error('Worker error:', error);
      // 重建 worker
      worker?.terminate();
      worker = null;
    };
  }
  return worker;
}

/**
 * 執行 JavaScript 程式碼
 */
export async function executeJavaScript(
  code: string,
  input?: string,
  timeout: number = TIMEOUT_MS
): Promise<{ success: boolean; result?: string; output: string; error?: string }> {
  return new Promise((resolve, reject) => {
    const id = ++messageId;
    const w = getWorker();

    const timeoutHandle = setTimeout(() => {
      pendingMessages.delete(id);
      // 終止並重建 worker
      worker?.terminate();
      worker = null;
      resolve({
        success: false,
        output: '',
        error: '執行超時：程式執行時間超過 5 秒，請檢查是否有無限迴圈。',
      });
    }, timeout);

    pendingMessages.set(id, { resolve, reject, timeout: timeoutHandle });
    w.postMessage({ id, code, input });
  });
}

// 別名，方便使用
export const runJavaScript = executeJavaScript;

/**
 * 執行 JavaScript 並驗證測試案例
 */
export async function runJavaScriptTests(
  code: string,
  testCases: TestCase[]
): Promise<CodeExecutionResult> {
  const startTime = performance.now();
  const testResults: TestCaseResult[] = [];
  let allPassed = true;

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const result = await executeJavaScript(code, testCase.input);
    
    // 取得輸出（可能是 return 值或 console.log）
    const actualOutput = (result.result || result.output).trim();
    const expectedOutput = (testCase.expectedOutput || testCase.expected).trim();
    const passed = actualOutput === expectedOutput;

    if (!passed) allPassed = false;

    testResults.push({
      testCaseId: testCase.id || `test-${i + 1}`,
      passed,
      actualOutput,
      expectedOutput,
      error: result.error,
    });
  }

  const executionTime = performance.now() - startTime;

  return {
    success: allPassed,
    output: testResults.map(r => r.actualOutput).join('\n'),
    executionTime,
    testResults,
    error: allPassed ? undefined : '部分測試案例未通過',
  };
}

/**
 * 驗證測試案例 (簡化版，供 LevelPage 使用)
 */
export async function validateTestCases(
  code: string,
  testCases: Array<{ input: string; expected: string; description: string }>
): Promise<{ passed: boolean; results: Array<{ input: string; expected: string; actual: string; passed: boolean }> }> {
  const results: Array<{ input: string; expected: string; actual: string; passed: boolean }> = [];
  let allPassed = true;

  for (const testCase of testCases) {
    const result = await executeJavaScript(code, testCase.input);
    const actualOutput = (result.result || result.output).trim();
    const expectedOutput = testCase.expected.trim();
    const passed = actualOutput === expectedOutput;

    if (!passed) allPassed = false;

    results.push({
      input: testCase.input,
      expected: testCase.expected,
      actual: actualOutput,
      passed,
    });
  }

  return { passed: allPassed, results };
}

/**
 * 終止 Worker
 */
export function terminateJsRunner(): void {
  if (worker) {
    worker.terminate();
    worker = null;
    pendingMessages.forEach(({ reject, timeout }) => {
      clearTimeout(timeout);
      reject(new Error('Worker terminated'));
    });
    pendingMessages.clear();
  }
}

// 友善錯誤訊息轉換
export function friendlyErrorMessage(error: string, _language: Language = 'javascript'): string {
  const errorMappings: Record<string, string> = {
    'is not defined': '變數或函數尚未定義，請確認是否有拼寫錯誤。',
    'is not a function': '這不是一個函數，請確認是否正確呼叫。',
    'Unexpected token': '語法錯誤：有意外的符號，請檢查括號、引號是否配對。',
    'Unexpected end of input': '程式碼不完整，請檢查是否缺少括號或分號。',
    'Cannot read property': '無法讀取屬性，可能是因為物件是 undefined 或 null。',
    'Maximum call stack': '遞迴太深了！可能是無限遞迴，請檢查終止條件。',
  };

  for (const [key, message] of Object.entries(errorMappings)) {
    if (error.includes(key)) {
      return message;
    }
  }

  return error;
}
