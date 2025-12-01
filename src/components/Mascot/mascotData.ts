/**
 * 吉祥物愛米的對話資料和工具函數
 * 增強版：添加程式概念提示和智慧對話系統
 */

import type { MascotMood, MascotDialog } from '@/types';

// 愛米的各種表情對應的顏文字/表情
export const MOOD_EMOJIS: Record<MascotMood, string> = {
  happy: '😊',
  thinking: '🤔',
  surprised: '😲',
  encouraging: '💪',
  celebrating: '🎉',
};

// 愛米的各種表情對應的顏色
export const MOOD_COLORS: Record<MascotMood, string> = {
  happy: 'from-pink-400 to-purple-500',
  thinking: 'from-blue-400 to-cyan-500',
  surprised: 'from-yellow-400 to-orange-500',
  encouraging: 'from-green-400 to-emerald-500',
  celebrating: 'from-yellow-400 to-pink-500',
};

// 預設對話內容
export const DEFAULT_DIALOGS: Record<string, MascotDialog[]> = {
  welcome: [
    {
      id: 'welcome-1',
      trigger: 'welcome',
      mood: 'happy',
      text: '歡迎來到程式冒險王國！我是愛米，你的程式學習夥伴！',
    },
  ],
  levelStart: [
    {
      id: 'level-start-1',
      trigger: 'level_start',
      mood: 'encouraging',
      text: '準備好挑戰了嗎？我相信你可以的！',
    },
    {
      id: 'level-start-2',
      trigger: 'level_start',
      mood: 'thinking',
      text: '讓我們來看看這一關要怎麼解...',
    },
    {
      id: 'level-start-3',
      trigger: 'level_start',
      mood: 'happy',
      text: '新的冒險開始了！一起加油吧！',
    },
  ],
  hint: [
    {
      id: 'hint-1',
      trigger: 'hint',
      mood: 'thinking',
      text: '需要提示嗎？看看關卡說明，答案就在那裡！',
    },
    {
      id: 'hint-2',
      trigger: 'hint',
      mood: 'encouraging',
      text: '仔細觀察地圖，想想角色要怎麼走到終點！',
    },
  ],
  success: [
    {
      id: 'success-1',
      trigger: 'success',
      mood: 'celebrating',
      text: '太棒了！你做到了！🎉',
    },
    {
      id: 'success-2',
      trigger: 'success',
      mood: 'happy',
      text: '完美！我就知道你可以的！',
    },
    {
      id: 'success-3',
      trigger: 'success',
      mood: 'celebrating',
      text: '厲害！你的程式技能又進步了！',
    },
  ],
  fail: [
    {
      id: 'fail-1',
      trigger: 'fail',
      mood: 'encouraging',
      text: '沒關係，錯誤是學習的一部分！再試一次吧！',
    },
    {
      id: 'fail-2',
      trigger: 'fail',
      mood: 'thinking',
      text: '哪裡出錯了呢？讓我們一起檢查看看！',
    },
    {
      id: 'fail-3',
      trigger: 'fail',
      mood: 'encouraging',
      text: '別灰心！每個程式高手都是從錯誤中成長的！',
    },
  ],
  idle: [
    {
      id: 'idle-1',
      trigger: 'idle',
      mood: 'happy',
      text: '有什麼需要幫忙的嗎？',
    },
    {
      id: 'idle-2',
      trigger: 'idle',
      mood: 'encouraging',
      text: '程式就像魔法，你正在學習施展它！',
    },
    {
      id: 'idle-3',
      trigger: 'idle',
      mood: 'thinking',
      text: '慢慢來，好的程式碼需要時間思考！',
    },
  ],
};

// 獲取隨機對話
export function getRandomDialog(trigger: MascotDialog['trigger']): MascotDialog | null {
  const dialogs = DEFAULT_DIALOGS[trigger];
  if (!dialogs || dialogs.length === 0) return null;
  return dialogs[Math.floor(Math.random() * dialogs.length)];
}

// ===== 程式概念提示系統 =====

// 程式概念類型
export type ConceptType = 
  | 'variable'
  | 'data_type'
  | 'operator'
  | 'condition'
  | 'loop'
  | 'array'
  | 'object'
  | 'function'
  | 'string'
  | 'template_string'
  | 'arrow_function'
  | 'array_method'
  | 'destructuring'
  | 'spread'
  | 'ternary'
  | 'promise'
  | 'async_await'
  | 'try_catch'
  | 'class'
  | 'python_indent'
  | 'python_list'
  | 'python_dict'
  | 'python_comprehension'
  | 'python_function'
  | 'python_class'
  | 'python_decorator'
  | 'python_lambda';

// 概念提示對話
export const CONCEPT_DIALOGS: Record<ConceptType, MascotDialog & { example?: string }> = {
  variable: {
    id: 'concept-variable',
    trigger: 'hint',
    mood: 'thinking',
    text: '變數就像一個盒子，可以用來存放資料。使用 let 或 const 來宣告變數！',
    example: 'let name = "愛米";\nconst age = 10;',
  },
  data_type: {
    id: 'concept-data-type',
    trigger: 'hint',
    mood: 'happy',
    text: '程式中有不同的資料類型：數字(number)、文字(string)、布林值(boolean)等！',
    example: 'let num = 42;      // 數字\nlet text = "你好";  // 文字\nlet flag = true;    // 布林值',
  },
  operator: {
    id: 'concept-operator',
    trigger: 'hint',
    mood: 'thinking',
    text: '運算符可以對資料進行計算：+ - * / 是基本運算，% 是取餘數，** 是次方！',
    example: '5 + 3   // 8\n10 % 3  // 1\n2 ** 3  // 8',
  },
  condition: {
    id: 'concept-condition',
    trigger: 'hint',
    mood: 'encouraging',
    text: 'if 條件判斷讓程式可以做決定！條件成立執行 if 區塊，否則執行 else 區塊。',
    example: 'if (score >= 60) {\n  console.log("及格！");\n} else {\n  console.log("再加油！");\n}',
  },
  loop: {
    id: 'concept-loop',
    trigger: 'hint',
    mood: 'happy',
    text: '迴圈可以重複執行程式碼！for 迴圈適合知道次數的情況，while 迴圈適合不確定次數時。',
    example: 'for (let i = 0; i < 5; i++) {\n  moveForward(1);\n}',
  },
  array: {
    id: 'concept-array',
    trigger: 'hint',
    mood: 'thinking',
    text: '陣列是一個有序的資料集合，用中括號 [] 建立，可以存放多個值！',
    example: 'let fruits = ["蘋果", "香蕉", "橘子"];\nconsole.log(fruits[0]); // "蘋果"',
  },
  object: {
    id: 'concept-object',
    trigger: 'hint',
    mood: 'happy',
    text: '物件用來存放相關的資料，使用鍵值對(key-value)的方式組織！',
    example: 'let player = {\n  name: "冒險者",\n  level: 1,\n  hp: 100\n};',
  },
  function: {
    id: 'concept-function',
    trigger: 'hint',
    mood: 'encouraging',
    text: '函數是可重複使用的程式碼區塊，可以接收參數並回傳結果！',
    example: 'function greet(name) {\n  return "你好，" + name + "！";\n}\ngreet("愛米"); // "你好，愛米！"',
  },
  string: {
    id: 'concept-string',
    trigger: 'hint',
    mood: 'happy',
    text: '字串是文字資料，可以用單引號或雙引號包起來。使用 + 可以連接字串！',
    example: 'let greeting = "Hello" + " " + "World";\nconsole.log(greeting); // "Hello World"',
  },
  template_string: {
    id: 'concept-template-string',
    trigger: 'hint',
    mood: 'thinking',
    text: '模板字串使用反引號 ` 包起來，可以用 ${} 嵌入變數，更方便組合文字！',
    example: 'let name = "愛米";\nlet msg = `你好，${name}！`;\nconsole.log(msg); // "你好，愛米！"',
  },
  arrow_function: {
    id: 'concept-arrow-function',
    trigger: 'hint',
    mood: 'happy',
    text: '箭頭函數是更簡潔的函數寫法，使用 => 來定義！',
    example: '// 傳統函數\nfunction add(a, b) { return a + b; }\n\n// 箭頭函數\nconst add = (a, b) => a + b;',
  },
  array_method: {
    id: 'concept-array-method',
    trigger: 'hint',
    mood: 'encouraging',
    text: '陣列方法可以對陣列進行各種操作：map 轉換、filter 篩選、reduce 累計！',
    example: 'let nums = [1, 2, 3];\nlet doubled = nums.map(n => n * 2);\n// [2, 4, 6]',
  },
  destructuring: {
    id: 'concept-destructuring',
    trigger: 'hint',
    mood: 'thinking',
    text: '解構賦值可以從陣列或物件中快速取出需要的值！',
    example: 'let [a, b] = [1, 2];\nlet {name, age} = {name: "愛米", age: 10};',
  },
  spread: {
    id: 'concept-spread',
    trigger: 'hint',
    mood: 'happy',
    text: '展開運算符 ... 可以把陣列或物件「攤開」來使用！',
    example: 'let arr1 = [1, 2];\nlet arr2 = [...arr1, 3, 4];\n// [1, 2, 3, 4]',
  },
  ternary: {
    id: 'concept-ternary',
    trigger: 'hint',
    mood: 'thinking',
    text: '三元運算符是簡化版的 if-else：條件 ? 成立時的值 : 不成立時的值',
    example: 'let status = score >= 60 ? "及格" : "不及格";',
  },
  promise: {
    id: 'concept-promise',
    trigger: 'hint',
    mood: 'encouraging',
    text: 'Promise 代表一個非同步操作的最終結果，可能成功(resolve)或失敗(reject)！',
    example: 'fetch(url)\n  .then(response => response.json())\n  .then(data => console.log(data));',
  },
  async_await: {
    id: 'concept-async-await',
    trigger: 'hint',
    mood: 'happy',
    text: 'async/await 讓非同步程式碼看起來像同步的，更容易閱讀和理解！',
    example: 'async function getData() {\n  let response = await fetch(url);\n  let data = await response.json();\n  return data;\n}',
  },
  try_catch: {
    id: 'concept-try-catch',
    trigger: 'hint',
    mood: 'thinking',
    text: 'try-catch 用來處理可能出錯的程式碼，避免程式崩潰！',
    example: 'try {\n  // 可能出錯的程式碼\n  riskyOperation();\n} catch (error) {\n  console.log("出錯了：", error);\n}',
  },
  class: {
    id: 'concept-class',
    trigger: 'hint',
    mood: 'encouraging',
    text: 'Class 類別是建立物件的藍圖，可以定義屬性和方法！',
    example: 'class Player {\n  constructor(name) {\n    this.name = name;\n  }\n  greet() {\n    return `我是${this.name}`;\n  }\n}',
  },
  // Python 概念
  python_indent: {
    id: 'concept-python-indent',
    trigger: 'hint',
    mood: 'thinking',
    text: 'Python 使用縮排來表示程式碼區塊，通常用 4 個空格。縮排很重要喔！',
    example: 'if score >= 60:\n    print("及格！")\nelse:\n    print("再加油！")',
  },
  python_list: {
    id: 'concept-python-list',
    trigger: 'hint',
    mood: 'happy',
    text: 'Python 的列表(list)類似陣列，用中括號建立，可以存放任何類型的資料！',
    example: 'fruits = ["蘋果", "香蕉", "橘子"]\nprint(fruits[0])  # 蘋果\nfruits.append("葡萄")',
  },
  python_dict: {
    id: 'concept-python-dict',
    trigger: 'hint',
    mood: 'thinking',
    text: '字典(dict)是 Python 的鍵值對集合，用大括號建立！',
    example: 'player = {\n    "name": "冒險者",\n    "level": 1\n}\nprint(player["name"])',
  },
  python_comprehension: {
    id: 'concept-python-comprehension',
    trigger: 'hint',
    mood: 'encouraging',
    text: '列表生成式是 Python 的強大功能，可以用一行程式碼建立列表！',
    example: '# 建立 1-10 的平方列表\nsquares = [x**2 for x in range(1, 11)]\n# [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]',
  },
  python_function: {
    id: 'concept-python-function',
    trigger: 'hint',
    mood: 'happy',
    text: 'Python 用 def 關鍵字定義函式，記得要縮排函式內容！',
    example: 'def greet(name):\n    return f"你好，{name}！"\n\nprint(greet("愛米"))',
  },
  python_class: {
    id: 'concept-python-class',
    trigger: 'hint',
    mood: 'thinking',
    text: 'Python 的類別用 class 定義，__init__ 是建構函式！',
    example: 'class Player:\n    def __init__(self, name):\n        self.name = name\n    \n    def greet(self):\n        return f"我是{self.name}"',
  },
  python_decorator: {
    id: 'concept-python-decorator',
    trigger: 'hint',
    mood: 'encouraging',
    text: '裝飾器是 Python 的進階功能，可以在不修改函式的情況下增加功能！',
    example: '@timer\ndef slow_function():\n    time.sleep(1)\n\n# 裝飾器會自動計算執行時間',
  },
  python_lambda: {
    id: 'concept-python-lambda',
    trigger: 'hint',
    mood: 'happy',
    text: 'lambda 是 Python 的匿名函式，適合簡單的一行函式！',
    example: '# 傳統函式\ndef double(x): return x * 2\n\n# lambda 函式\ndouble = lambda x: x * 2',
  },
};

// 根據關卡概念獲取提示對話
export function getConceptDialog(concept: string): (MascotDialog & { example?: string }) | null {
  const conceptMap: Record<string, ConceptType> = {
    'variable': 'variable',
    '變數': 'variable',
    'data-type': 'data_type',
    '資料型態': 'data_type',
    'operator': 'operator',
    '運算符': 'operator',
    'condition': 'condition',
    '條件判斷': 'condition',
    'if-else': 'condition',
    'loop': 'loop',
    '迴圈': 'loop',
    'for': 'loop',
    'while': 'loop',
    'array': 'array',
    '陣列': 'array',
    'object': 'object',
    '物件': 'object',
    'function': 'function',
    '函數': 'function',
    'template-literal': 'template_string',
    '模板字串': 'template_string',
    'arrow-function': 'arrow_function',
    '箭頭函數': 'arrow_function',
    'map': 'array_method',
    'filter': 'array_method',
    'reduce': 'array_method',
    '陣列方法': 'array_method',
    'destructuring': 'destructuring',
    '解構賦值': 'destructuring',
    'spread': 'spread',
    '展開運算符': 'spread',
    'ternary': 'ternary',
    '三元運算符': 'ternary',
    'promise': 'promise',
    'async-await': 'async_await',
    'try-catch': 'try_catch',
    '錯誤處理': 'try_catch',
    'class': 'class',
    '類別': 'class',
    'python-indent': 'python_indent',
    '縮排': 'python_indent',
    'python-list': 'python_list',
    '列表': 'python_list',
    'python-dict': 'python_dict',
    '字典': 'python_dict',
    'list-comprehension': 'python_comprehension',
    '列表生成式': 'python_comprehension',
    'python-function': 'python_function',
    'python-class': 'python_class',
    'decorator': 'python_decorator',
    '裝飾器': 'python_decorator',
    'lambda': 'python_lambda',
  };

  const conceptType = conceptMap[concept.toLowerCase()];
  if (!conceptType) return null;
  
  return CONCEPT_DIALOGS[conceptType];
}

// ===== 錯誤提示系統 =====

// 錯誤類型定義
export type ErrorType = 
  | 'syntax_error'
  | 'undefined_variable'
  | 'infinite_loop'
  | 'type_error'
  | 'collision'
  | 'out_of_bounds'
  | 'timeout'
  | 'wrong_output'
  | 'missing_function'
  | 'generic';

// 錯誤專用對話（增強版）
export const ERROR_DIALOGS: Record<ErrorType, MascotDialog & { suggestion?: string }> = {
  syntax_error: {
    id: 'error-syntax',
    trigger: 'fail',
    mood: 'thinking',
    text: '程式碼好像有點語法問題喔！檢查一下括號、引號有沒有配對吧！',
    suggestion: '常見問題：\n• 括號 () {} [] 是否配對\n• 引號 "" \'\' `` 是否配對\n• 分號是否遺漏\n• 拼字是否正確',
  },
  undefined_variable: {
    id: 'error-undefined',
    trigger: 'fail',
    mood: 'encouraging',
    text: '這個名字我不認識呢～是不是打錯字了？或是忘記先定義變數？',
    suggestion: '檢查看看：\n• 變數名稱拼字是否正確\n• 是否有先用 let/const 宣告\n• 大小寫是否一致',
  },
  infinite_loop: {
    id: 'error-loop',
    trigger: 'fail',
    mood: 'surprised',
    text: '程式跑太久了！可能陷入無限迴圈了，檢查一下迴圈的終止條件吧！',
    suggestion: '確認：\n• 迴圈條件是否能變成 false\n• 計數器是否有正確更新\n• 遞迴是否有終止條件',
  },
  type_error: {
    id: 'error-type',
    trigger: 'fail',
    mood: 'thinking',
    text: '資料型別不對喔！你可能把數字和文字混在一起了，或是對錯誤的型別做了操作。',
    suggestion: '注意：\n• 數字和字串不能直接比較\n• 陣列方法只能用在陣列上\n• null/undefined 不能呼叫方法',
  },
  collision: {
    id: 'error-collision',
    trigger: 'fail',
    mood: 'surprised',
    text: '哎呀，撞牆了！試著調整移動的步數或方向吧！',
    suggestion: '想想看：\n• 移動幾步會撞到障礙物？\n• 是否需要先轉向？\n• 地圖邊界在哪裡？',
  },
  out_of_bounds: {
    id: 'error-bounds',
    trigger: 'fail',
    mood: 'encouraging',
    text: '角色走出地圖外了！注意不要讓角色走到界外喔！',
    suggestion: '提示：\n• 數一數地圖有幾格\n• 確認移動方向是否正確\n• 步數是否太多了',
  },
  timeout: {
    id: 'error-timeout',
    trigger: 'fail',
    mood: 'thinking',
    text: '執行超時了！程式可能跑得太久，檢查一下有沒有無窮迴圈或太多計算。',
    suggestion: '可能原因：\n• 無限迴圈\n• 遞迴沒有終止條件\n• 計算量過大',
  },
  wrong_output: {
    id: 'error-wrong-output',
    trigger: 'fail',
    mood: 'thinking',
    text: '程式執行了，但結果不太對呢。再檢查一下邏輯吧！',
    suggestion: '除錯技巧：\n• 用 console.log 印出中間值\n• 確認輸入值是否正確\n• 逐步檢查程式邏輯',
  },
  missing_function: {
    id: 'error-missing-function',
    trigger: 'fail',
    mood: 'encouraging',
    text: '找不到這個函式！確認是否有正確呼叫遊戲提供的指令？',
    suggestion: '可用指令：\n• moveForward(步數)\n• turnLeft()\n• turnRight()\n• collect()',
  },
  generic: {
    id: 'error-generic',
    trigger: 'fail',
    mood: 'encouraging',
    text: '出錯了，但沒關係！錯誤是學習的一部分，再試一次吧！',
    suggestion: '一般建議：\n• 仔細閱讀錯誤訊息\n• 檢查最近修改的程式碼\n• 試著簡化問題',
  },
};

// 錯誤分類函數（增強版）
export function classifyError(errorMessage: string): ErrorType {
  const lowerMessage = errorMessage.toLowerCase();
  
  // 語法錯誤
  if (
    lowerMessage.includes('syntaxerror') ||
    lowerMessage.includes('unexpected token') ||
    lowerMessage.includes('unexpected end') ||
    lowerMessage.includes('語法錯誤') ||
    lowerMessage.includes('parsing error')
  ) {
    return 'syntax_error';
  }
  
  // 未定義變數
  if (
    lowerMessage.includes('is not defined') ||
    lowerMessage.includes('nameerror') ||
    lowerMessage.includes('referenceerror') ||
    lowerMessage.includes('未定義')
  ) {
    return 'undefined_variable';
  }
  
  // 無限迴圈/遞迴
  if (
    lowerMessage.includes('maximum call stack') ||
    lowerMessage.includes('recursionerror') ||
    lowerMessage.includes('too much recursion') ||
    lowerMessage.includes('無窮迴圈') ||
    lowerMessage.includes('遞迴')
  ) {
    return 'infinite_loop';
  }
  
  // 型別錯誤
  if (
    lowerMessage.includes('typeerror') ||
    lowerMessage.includes('is not a function') ||
    lowerMessage.includes('cannot read property') ||
    lowerMessage.includes('型別錯誤')
  ) {
    return 'type_error';
  }
  
  // 缺少函式
  if (
    lowerMessage.includes('is not a function') ||
    lowerMessage.includes('找不到函式') ||
    lowerMessage.includes('undefined function')
  ) {
    return 'missing_function';
  }
  
  // 碰撞錯誤
  if (
    lowerMessage.includes('collision') ||
    lowerMessage.includes('撞牆') ||
    lowerMessage.includes('碰撞') ||
    lowerMessage.includes('obstacle')
  ) {
    return 'collision';
  }
  
  // 超出邊界
  if (
    lowerMessage.includes('out of bounds') ||
    lowerMessage.includes('indexerror') ||
    lowerMessage.includes('超出範圍') ||
    lowerMessage.includes('索引錯誤') ||
    lowerMessage.includes('boundary')
  ) {
    return 'out_of_bounds';
  }
  
  // 超時
  if (
    lowerMessage.includes('timeout') ||
    lowerMessage.includes('超時') ||
    lowerMessage.includes('timed out') ||
    lowerMessage.includes('執行時間過長')
  ) {
    return 'timeout';
  }
  
  // 輸出錯誤
  if (
    lowerMessage.includes('expected') ||
    lowerMessage.includes('預期') ||
    lowerMessage.includes('結果不符') ||
    lowerMessage.includes('wrong answer')
  ) {
    return 'wrong_output';
  }
  
  return 'generic';
}

// 根據錯誤取得對應的吉祥物對話
export function getErrorDialog(errorMessage: string): MascotDialog & { suggestion?: string } {
  const errorType = classifyError(errorMessage);
  return ERROR_DIALOGS[errorType];
}

// 首次執行提示
export const FIRST_RUN_TIPS: MascotDialog[] = [
  {
    id: 'first-run-1',
    trigger: 'hint',
    mood: 'happy',
    text: '點擊「執行」按鈕來運行你的程式碼！看看角色會怎麼動。',
  },
  {
    id: 'first-run-2',
    trigger: 'hint',
    mood: 'encouraging',
    text: '別忘了，moveForward(3) 會讓角色向前走 3 步喔！',
  },
];

// 長時間未操作提示
export const IDLE_TIPS: MascotDialog[] = [
  {
    id: 'idle-tip-1',
    trigger: 'idle',
    mood: 'thinking',
    text: '需要提示嗎？點擊「💡提示」按鈕我可以給你一些建議！',
  },
  {
    id: 'idle-tip-2',
    trigger: 'idle',
    mood: 'encouraging',
    text: '可以試著把問題拆解成小步驟，一步一步解決！',
  },
  {
    id: 'idle-tip-3',
    trigger: 'idle',
    mood: 'happy',
    text: '不確定的話，可以先寫一點程式碼測試看看效果！',
  },
];
