// Python 執行器 - 使用 Pyodide (WASM)
// Pyodide 是一個約 20MB 的 Python 執行環境，需要懶加載

import type { CodeExecutionResult, TestCase } from '@/types';

// Pyodide 類型定義
interface PyodideInterface {
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, value: unknown) => void;
  };
  loadPackage: (packages: string | string[]) => Promise<void>;
}

// Pyodide CDN 載入腳本
const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/';

let pyodideInstance: PyodideInterface | null = null;
let loadingPromise: Promise<PyodideInterface> | null = null;

// 友善的 Python 錯誤訊息對照表
const friendlyPythonErrors: Record<string, string> = {
  'SyntaxError': '語法錯誤',
  'IndentationError': '縮排錯誤：Python 需要正確的縮排',
  'NameError': '名稱錯誤：變數或函式未定義',
  'TypeError': '型別錯誤：操作不被允許',
  'ValueError': '值錯誤：輸入的值不正確',
  'IndexError': '索引錯誤：超出列表範圍',
  'KeyError': '鍵錯誤：字典中找不到這個鍵',
  'ZeroDivisionError': '除零錯誤：不能除以零',
  'AttributeError': '屬性錯誤：物件沒有這個屬性',
  'ImportError': '匯入錯誤：找不到模組',
  'RuntimeError': '執行錯誤',
  'RecursionError': '遞迴錯誤：函式呼叫自己太多次了',
  'MemoryError': '記憶體錯誤：程式使用太多記憶體',
  'TimeoutError': '超時錯誤：程式執行太久了',
};

// 友善化 Python 錯誤訊息
function friendlyPythonError(error: string, _language: string = 'zh-TW'): string {
  for (const [errorType, message] of Object.entries(friendlyPythonErrors)) {
    if (error.includes(errorType)) {
      // 提取錯誤細節
      const match = error.match(new RegExp(`${errorType}:\\s*(.+)`));
      const detail = match ? match[1] : '';
      return `${message}${detail ? `：${detail}` : ''}`;
    }
  }
  return error;
}

// 檢查 Pyodide 是否已載入
export function isPyodideLoaded(): boolean {
  return pyodideInstance !== null;
}

// 檢查 Pyodide 是否正在載入
export function isPyodideLoading(): boolean {
  return loadingPromise !== null && pyodideInstance === null;
}

// 懶加載 Pyodide
export async function loadPyodide(): Promise<PyodideInterface> {
  // 如果已經載入，直接返回
  if (pyodideInstance) {
    return pyodideInstance;
  }

  // 如果正在載入，等待載入完成
  if (loadingPromise) {
    return loadingPromise;
  }

  // 開始載入
  loadingPromise = (async () => {
    try {
      // 動態載入 Pyodide 腳本
      if (!('loadPyodide' in window)) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `${PYODIDE_CDN}pyodide.js`;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('無法載入 Pyodide'));
          document.head.appendChild(script);
        });
      }

      // 初始化 Pyodide
      const loadPyodideFn = (window as unknown as { loadPyodide: (config: { indexURL: string }) => Promise<PyodideInterface> }).loadPyodide;
      pyodideInstance = await loadPyodideFn({
        indexURL: PYODIDE_CDN,
      });

      // 設定基本的遊戲 API
      await setupGameAPI(pyodideInstance);

      return pyodideInstance;
    } catch (error) {
      loadingPromise = null;
      throw error;
    }
  })();

  return loadingPromise;
}

// 設定遊戲 API
async function setupGameAPI(pyodide: PyodideInterface): Promise<void> {
  // 定義遊戲 API
  const gameAPI = `
# 遊戲 API
import sys
from io import StringIO

# 捕獲 print 輸出
_output_buffer = StringIO()
_original_stdout = sys.stdout

def _capture_output():
    global _output_buffer
    _output_buffer = StringIO()
    sys.stdout = _output_buffer

def _get_output():
    sys.stdout = _original_stdout
    return _output_buffer.getvalue()

# 遊戲動作記錄
_game_actions = []

def move_forward(steps=1):
    """向前移動指定步數"""
    _game_actions.append(('move_forward', steps))
    print(f"向前走 {steps} 步")

def turn_left():
    """向左轉"""
    _game_actions.append(('turn_left', None))
    print("向左轉")

def turn_right():
    """向右轉"""
    _game_actions.append(('turn_right', None))
    print("向右轉")

def collect():
    """收集寶物"""
    _game_actions.append(('collect', None))
    print("收集寶物")

def attack():
    """攻擊敵人"""
    _game_actions.append(('attack', None))
    print("攻擊！")

def get_actions():
    """取得所有動作"""
    return _game_actions.copy()

def reset_actions():
    """重設動作記錄"""
    global _game_actions
    _game_actions = []
`;

  pyodide.runPython(gameAPI);
}

// 執行 Python 程式碼
export async function runPython(
  code: string,
  timeout: number = 5000
): Promise<CodeExecutionResult> {
  const startTime = performance.now();
  
  try {
    // 確保 Pyodide 已載入
    const pyodide = await loadPyodide();

    // 包裝程式碼以捕獲輸出
    const wrappedCode = `
_capture_output()
reset_actions()
try:
${code.split('\n').map(line => '    ' + line).join('\n')}
except Exception as e:
    print(f"錯誤: {e}")
finally:
    pass
`;

    // 設定超時
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('TimeoutError: 程式執行超時')), timeout);
    });

    // 執行程式碼
    await Promise.race([
      pyodide.runPythonAsync(wrappedCode),
      timeoutPromise,
    ]);

    // 取得輸出
    const output = pyodide.runPython('_get_output()') as string;

    const executionTime = performance.now() - startTime;

    return {
      success: true,
      output: output.trim(),
      executionTime,
    };
  } catch (error) {
    const executionTime = performance.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : String(error);

    return {
      success: false,
      output: '',
      error: friendlyPythonError(errorMessage),
      executionTime,
    };
  }
}

// 驗證測試案例
export async function validatePythonTestCases(
  code: string,
  testCases: TestCase[]
): Promise<{ passed: boolean; results: Array<{ input: string; expected: string; actual: string; passed: boolean }> }> {
  const results: Array<{ input: string; expected: string; actual: string; passed: boolean }> = [];
  let allPassed = true;

  for (const testCase of testCases) {
    try {
      const pyodide = await loadPyodide();
      
      // 準備測試程式碼
      const testCode = `
${code}

# 執行測試
result = None
${testCase.input}
`;
      
      pyodide.runPython('_capture_output()');
      await pyodide.runPythonAsync(testCode);
      const output = (pyodide.runPython('_get_output()') as string).trim();

      const passed = output === testCase.expected;
      if (!passed) allPassed = false;

      results.push({
        input: testCase.input,
        expected: testCase.expected,
        actual: output,
        passed,
      });
    } catch (error) {
      allPassed = false;
      results.push({
        input: testCase.input,
        expected: testCase.expected,
        actual: error instanceof Error ? friendlyPythonError(error.message) : '執行錯誤',
        passed: false,
      });
    }
  }

  return { passed: allPassed, results };
}

// 預載 Pyodide（可選，用於提前載入）
export function preloadPyodide(): void {
  // 在背景載入 Pyodide
  loadPyodide().catch(error => {
    console.warn('Pyodide 預載失敗:', error);
  });
}

export default {
  loadPyodide,
  runPython,
  validatePythonTestCases,
  isPyodideLoaded,
  isPyodideLoading,
  preloadPyodide,
};
