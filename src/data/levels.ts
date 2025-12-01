/**
 * 關卡資料定義
 * 包含 45 個關卡：邏輯森林(1-15)、JS神殿(16-30)、Python城堡(31-45)
 */

import type { Level, MapConfig, TileTypeValue, MapTile } from '@/types';
import { TileType } from '@/types';

// ===== 地圖配置模板 =====
// 創建 5x5 的簡單地圖
const createSimpleMap = (
  startX: number, 
  startY: number, 
  goalX: number, 
  goalY: number,
  pathTiles: Array<{x: number, y: number}>,
  direction: number = 1 // 1 = 向右
): MapConfig => {
  const tiles: MapTile[] = [];
  const gridWidth = 5;
  const gridHeight = 5;
  
  // 建立基本地圖（全部牆壁）
  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const isStart = x === startX && y === startY;
      const isGoal = x === goalX && y === goalY;
      const isPath = pathTiles.some(p => p.x === x && p.y === y);
      
      let type: TileTypeValue = TileType.WALL;
      if (isStart) type = TileType.START;
      else if (isGoal) type = TileType.GOAL;
      else if (isPath) type = TileType.FLOOR;
      
      tiles.push({ x, y, type });
    }
  }
  
  return {
    gridWidth,
    gridHeight,
    tiles,
    start: { x: startX, y: startY, direction },
    goal: { x: goalX, y: goalY },
    collectibles: [],
    theme: 'forest',
  };
};

// ===== 邏輯森林 (關卡 1-15) =====
const logicForestLevels: Level[] = [
  {
    id: 'logic-1',
    region: 'logic-forest',
    order: 1,
    title: '歡迎村莊',
    description: '歡迎來到邏輯森林！讓我們學習程式的第一步：讓角色移動。使用 moveForward() 讓角色向前走。',
    difficulty: 1,
    xpReward: 50,
    coinReward: 10,
    concepts: ['函式呼叫', '順序執行'],
    hint: '呼叫 moveForward(3) 讓角色向前走 3 步',
    starterCode: '// 讓角色向前走 3 步到達終點\n',
    solution: 'moveForward(3);',
    testCases: [
      { input: '', expected: '向前走 3 步', description: '角色應該向前走 3 步' },
      { input: '', expected: '向前走 3 步', description: '確認移動步數正確' }
    ],
    allowedBlocks: ['game_move_forward'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'movement',
    // 關卡 1 地圖：直線路徑（向右 3 步）
    mapConfig: createSimpleMap(1, 2, 4, 2, [
      {x: 2, y: 2}, {x: 3, y: 2}
    ], 1), // 1 = 向右
  },
  {
    id: 'logic-2',
    region: 'logic-forest',
    order: 2,
    title: '轉彎小徑',
    description: '有時候路不是直的！學習使用 turnLeft() 和 turnRight() 來改變方向。',
    difficulty: 1,
    xpReward: 60,
    coinReward: 15,
    concepts: ['順序執行', '方向控制'],
    hint: '先向前走，然後轉彎，再繼續走',
    starterCode: '// 向前走 2 步，左轉，再向前走 2 步\n',
    solution: 'moveForward(2);\nturnLeft();\nmoveForward(2);',
    testCases: [
      { input: '', expected: '向前走 2 步\n向左轉\n向前走 2 步', description: '完成 L 形路徑' },
      { input: '', expected: '向前走 2 步\n向左轉\n向前走 2 步', description: '確認轉彎方向正確' }
    ],
    allowedBlocks: ['game_move_forward', 'game_turn_left', 'game_turn_right'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'movement',
    // 關卡 2 地圖：L 形路徑（右 2 步，上 2 步）
    mapConfig: createSimpleMap(1, 3, 3, 1, [
      {x: 2, y: 3}, {x: 3, y: 3}, {x: 3, y: 2}
    ], 1), // 1 = 向右
  },
  {
    id: 'logic-3',
    region: 'logic-forest',
    order: 3,
    title: '變數寶箱',
    description: '變數就像是有名字的寶箱，可以存放東西！學習使用 let 宣告變數。',
    difficulty: 1,
    xpReward: 70,
    coinReward: 20,
    concepts: ['變數宣告', '賦值'],
    hint: '使用 let 寶物 = 5; 來創建一個變數',
    starterCode: '// 創建一個變數叫做 coins，存放 10 個金幣\n// 然後用 console.log 印出來\n',
    solution: 'let coins = 10;\nconsole.log(coins);',
    testCases: [
      { input: '', expected: '10', description: '正確宣告並印出變數值' },
      { input: '', expected: '10', description: '確認輸出為數字 10' },
      { input: '', expected: '10', description: '只輸出一行' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-4',
    region: 'logic-forest',
    order: 4,
    title: '資料型態花園',
    description: '在程式世界中，資料有不同的類型：數字、文字、布林值。來認識它們吧！',
    difficulty: 1,
    xpReward: 80,
    coinReward: 20,
    concepts: ['數字', '字串', '布林值'],
    hint: '數字不需要引號，文字需要用引號包起來',
    starterCode: '// 創建三個變數：\n// age (數字) = 12\n// name (文字) = "勇者"\n// isHero (布林) = true\n// 然後依序印出它們\n',
    solution: 'let age = 12;\nlet name = "勇者";\nlet isHero = true;\nconsole.log(age);\nconsole.log(name);\nconsole.log(isHero);',
    testCases: [
      { input: '', expected: '12\n勇者\ntrue', description: '正確印出三種資料型態' },
      { input: '', expected: '12\n勇者\ntrue', description: '確認順序為數字、文字、布林' },
      { input: '', expected: '12\n勇者\ntrue', description: '確認輸出格式正確' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'text', 'logic_boolean', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-5',
    region: 'logic-forest',
    order: 5,
    title: '運算符瀑布',
    description: '學習使用數學運算符來計算！加(+)、減(-)、乘(*)、除(/)。',
    difficulty: 2,
    xpReward: 90,
    coinReward: 25,
    concepts: ['算術運算', '運算符優先順序'],
    hint: '先乘除後加減，或使用括號改變順序',
    starterCode: '// 計算勇者的總攻擊力\n// 基礎攻擊力 = 10\n// 武器加成 = 5\n// 技能倍率 = 2\n// 總攻擊力 = (基礎 + 武器) * 倍率\n',
    solution: 'let base = 10;\nlet weapon = 5;\nlet multiplier = 2;\nlet total = (base + weapon) * multiplier;\nconsole.log(total);',
    testCases: [
      { input: '', expected: '30', description: '正確計算總攻擊力為 30' },
      { input: '', expected: '30', description: '確認使用括號改變運算順序' },
      { input: '', expected: '30', description: '(10 + 5) * 2 = 30' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'math_arithmetic', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'calculation',
  },
  {
    id: 'logic-6',
    region: 'logic-forest',
    order: 6,
    title: '條件岔路',
    description: '來到岔路口了！使用 if 條件判斷來決定要走哪條路。',
    difficulty: 2,
    xpReward: 100,
    coinReward: 30,
    concepts: ['if 條件判斷', '比較運算符'],
    hint: '使用 if (條件) { ... } 來判斷',
    starterCode: '// 如果 HP > 50，印出 "狀態良好"\n// 否則印出 "需要治療"\nlet hp = 80;\n',
    solution: 'let hp = 80;\nif (hp > 50) {\n  console.log("狀態良好");\n} else {\n  console.log("需要治療");\n}',
    testCases: [
      { input: '', expected: '狀態良好', description: 'HP 80 > 50，應印出狀態良好' },
      { input: '', expected: '狀態良好', description: '確認 if 條件判斷正確' },
      { input: '', expected: '狀態良好', description: '只輸出一個結果' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'controls_if', 'logic_compare', 'text_print', 'text'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-7',
    region: 'logic-forest',
    order: 7,
    title: '布林橋樑',
    description: '學習使用布林運算 AND(&&) 和 OR(||) 來組合多個條件。',
    difficulty: 2,
    xpReward: 110,
    coinReward: 30,
    concepts: ['邏輯運算', 'AND', 'OR'],
    hint: '&& 表示「而且」，|| 表示「或者」',
    starterCode: '// 通過橋樑的條件：\n// 有鑰匙 AND 等級 >= 5\nlet hasKey = true;\nlet level = 7;\n// 判斷是否可以通過\n',
    solution: 'let hasKey = true;\nlet level = 7;\nif (hasKey && level >= 5) {\n  console.log("可以通過");\n} else {\n  console.log("無法通過");\n}',
    testCases: [
      { input: '', expected: '可以通過', description: '有鑰匙且等級足夠' },
      { input: '', expected: '可以通過', description: '確認 AND 運算正確' },
      { input: '', expected: '可以通過', description: 'hasKey=true && level=7 >= 5' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'logic_boolean', 'controls_if', 'logic_compare', 'logic_operation', 'text_print', 'text'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-8',
    region: 'logic-forest',
    order: 8,
    title: 'For 迴圈山洞',
    description: '山洞裡有 5 個寶箱！使用 for 迴圈來一個一個打開它們。',
    difficulty: 2,
    xpReward: 120,
    coinReward: 35,
    concepts: ['for 迴圈', '計數器'],
    hint: 'for (let i = 1; i <= 5; i++) { ... }',
    starterCode: '// 使用 for 迴圈印出 1 到 5\n',
    solution: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}',
    testCases: [
      { input: '', expected: '1\n2\n3\n4\n5', description: '印出 1 到 5' },
      { input: '', expected: '1\n2\n3\n4\n5', description: '確認迴圈執行 5 次' },
      { input: '', expected: '1\n2\n3\n4\n5', description: '確認從 1 開始到 5 結束' }
    ],
    allowedBlocks: ['controls_for', 'variables_get', 'math_number', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-9',
    region: 'logic-forest',
    order: 9,
    title: 'While 沼澤',
    description: '沼澤很危險！使用 while 迴圈，只要還有體力就繼續前進。',
    difficulty: 2,
    xpReward: 130,
    coinReward: 35,
    concepts: ['while 迴圈', '條件控制'],
    hint: 'while (條件) { ... } 會在條件為 true 時持續執行',
    starterCode: '// 從 5 倒數到 1\nlet count = 5;\n',
    solution: 'let count = 5;\nwhile (count >= 1) {\n  console.log(count);\n  count--;\n}',
    testCases: [
      { input: '', expected: '5\n4\n3\n2\n1', description: '從 5 倒數到 1' },
      { input: '', expected: '5\n4\n3\n2\n1', description: '確認倒數順序正確' },
      { input: '', expected: '5\n4\n3\n2\n1', description: '確認在 1 時停止' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'controls_whileUntil', 'logic_compare', 'math_arithmetic', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-10',
    region: 'logic-forest',
    order: 10,
    title: '巢狀迴圈迷宮',
    description: '迷宮有 3 層，每層有 3 個房間。使用巢狀迴圈來探索所有房間！',
    difficulty: 3,
    xpReward: 150,
    coinReward: 40,
    concepts: ['巢狀迴圈'],
    hint: '一個迴圈控制層數，另一個控制房間',
    starterCode: '// 印出 3x3 的座標\n// 例如：(1,1) (1,2) (1,3) ...\n',
    solution: 'for (let i = 1; i <= 3; i++) {\n  for (let j = 1; j <= 3; j++) {\n    console.log("(" + i + "," + j + ")");\n  }\n}',
    testCases: [
      { input: '', expected: '(1,1)\n(1,2)\n(1,3)\n(2,1)\n(2,2)\n(2,3)\n(3,1)\n(3,2)\n(3,3)', description: '印出所有座標' },
      { input: '', expected: '(1,1)\n(1,2)\n(1,3)\n(2,1)\n(2,2)\n(2,3)\n(3,1)\n(3,2)\n(3,3)', description: '確認共 9 個座標' },
      { input: '', expected: '(1,1)\n(1,2)\n(1,3)\n(2,1)\n(2,2)\n(2,3)\n(3,1)\n(3,2)\n(3,3)', description: '確認外層迴圈控制第一個數字' }
    ],
    allowedBlocks: ['controls_for', 'variables_get', 'math_number', 'text_join', 'text', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-11',
    region: 'logic-forest',
    order: 11,
    title: '陣列背包',
    description: '冒險者的背包可以裝很多東西！學習使用陣列來管理物品。',
    difficulty: 2,
    xpReward: 140,
    coinReward: 40,
    concepts: ['陣列', '索引'],
    hint: '陣列索引從 0 開始',
    starterCode: '// 創建一個背包陣列，包含：劍、盾、藥水\n// 印出第一個物品\n',
    solution: 'let bag = ["劍", "盾", "藥水"];\nconsole.log(bag[0]);',
    testCases: [
      { input: '', expected: '劍', description: '印出陣列第一個元素' },
      { input: '', expected: '劍', description: '確認索引 0 對應第一個元素' },
      { input: '', expected: '劍', description: '只輸出一個物品名稱' }
    ],
    allowedBlocks: ['lists_create_with', 'lists_getIndex', 'variables_set', 'variables_get', 'text', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-12',
    region: 'logic-forest',
    order: 12,
    title: '陣列方法森林',
    description: '學習陣列的強大方法：push 添加、pop 移除、length 長度。',
    difficulty: 3,
    xpReward: 160,
    coinReward: 45,
    concepts: ['陣列方法', 'push', 'pop', 'length'],
    hint: 'array.push() 在尾端加入，array.pop() 移除尾端',
    starterCode: '// 創建空陣列 items\n// 依序加入 "蘋果"、"香蕉"、"橘子"\n// 移除最後一個\n// 印出剩餘數量\n',
    solution: 'let items = [];\nitems.push("蘋果");\nitems.push("香蕉");\nitems.push("橘子");\nitems.pop();\nconsole.log(items.length);',
    testCases: [
      { input: '', expected: '2', description: '正確操作後剩 2 個物品' },
      { input: '', expected: '2', description: '確認 push 3 次 pop 1 次' },
      { input: '', expected: '2', description: '使用 length 屬性取得長度' }
    ],
    allowedBlocks: ['lists_create_with', 'lists_getIndex', 'lists_setIndex', 'variables_set', 'variables_get', 'text', 'math_number', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-13',
    region: 'logic-forest',
    order: 13,
    title: '物件寶庫',
    description: '物件可以用名稱存取資料，就像有標籤的寶庫！',
    difficulty: 3,
    xpReward: 170,
    coinReward: 50,
    concepts: ['物件', '屬性存取'],
    hint: '使用 object.property 或 object["property"] 存取',
    starterCode: '// 創建勇者物件，包含：\n// name: "艾爾"\n// level: 10\n// hp: 100\n// 印出勇者的名字\n',
    solution: 'let hero = {\n  name: "艾爾",\n  level: 10,\n  hp: 100\n};\nconsole.log(hero.name);',
    testCases: [
      { input: '', expected: '艾爾', description: '正確存取物件屬性' },
      { input: '', expected: '艾爾', description: '使用點記法或中括號存取' },
      { input: '', expected: '艾爾', description: '只印出 name 屬性' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'text', 'math_number', 'text_print'],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-14',
    region: 'logic-forest',
    order: 14,
    title: '函數魔法陣',
    description: '函數是可以重複使用的魔法！學習定義和呼叫函數。',
    difficulty: 3,
    xpReward: 180,
    coinReward: 50,
    concepts: ['函數定義', '函數呼叫'],
    hint: 'function 名稱() { ... } 然後呼叫 名稱()',
    starterCode: '// 定義一個函數 sayHello\n// 印出 "你好，冒險者！"\n// 呼叫它兩次\n',
    solution: 'function sayHello() {\n  console.log("你好，冒險者！");\n}\nsayHello();\nsayHello();',
    testCases: [
      { input: '', expected: '你好，冒險者！\n你好，冒險者！', description: '函數被呼叫兩次' },
      { input: '', expected: '你好，冒險者！\n你好，冒險者！', description: '確認輸出兩行相同文字' },
      { input: '', expected: '你好，冒險者！\n你好，冒險者！', description: '函數可重複呼叫' }
    ],
    allowedBlocks: ['procedures_defnoreturn', 'procedures_callnoreturn', 'text_print', 'text'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'logic-15',
    region: 'logic-forest',
    order: 15,
    title: '🌲 森林守護者 BOSS',
    description: '森林守護者出現了！運用你學到的所有技能來打敗它！',
    difficulty: 4,
    xpReward: 300,
    coinReward: 100,
    concepts: ['綜合應用'],
    hint: '結合變數、迴圈、條件、函數來解決問題',
    starterCode: '// BOSS 有 100 HP\n// 每次攻擊造成 15-25 傷害（使用 Math.floor(Math.random() * 11) + 15）\n// 計算需要幾次攻擊才能打敗 BOSS\n// 注意：為了測試，請使用固定傷害 20\n',
    solution: 'let bossHp = 100;\nlet attacks = 0;\nwhile (bossHp > 0) {\n  bossHp -= 20;\n  attacks++;\n}\nconsole.log(attacks);',
    testCases: [
      { input: '', expected: '5', description: '以固定傷害 20 計算，需要 5 次攻擊' },
      { input: '', expected: '5', description: '確認 BOSS 被擊敗' },
      { input: '', expected: '5', description: '100 HP / 20 傷害 = 5 次' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'math_arithmetic', 'controls_whileUntil', 'logic_compare', 'text_print'],
    editorMode: 'both',
    language: 'javascript',
    levelType: 'output',
    isBoss: true,
  },
];

// ===== JavaScript 神殿 (關卡 16-30) =====
const jsTempleLevels: Level[] = [
  {
    id: 'js-16',
    region: 'js-temple',
    order: 16,
    title: 'JS 神廟入口',
    description: '歡迎來到 JavaScript 神殿！這裡我們將學習更進階的 JS 技巧。',
    difficulty: 2,
    xpReward: 150,
    coinReward: 40,
    concepts: ['字串方法'],
    hint: '使用 .toUpperCase() 和 .toLowerCase()',
    starterCode: '// 將 "Hello World" 轉成全大寫\nlet text = "Hello World";\n',
    solution: 'let text = "Hello World";\nconsole.log(text.toUpperCase());',
    testCases: [
      { input: '', expected: 'HELLO WORLD', description: '正確轉換為大寫' },
      { input: '', expected: 'HELLO WORLD', description: '所有字母都應為大寫' },
      { input: '', expected: 'HELLO WORLD', description: '空格保留' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'text', 'text_print'],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-17',
    region: 'js-temple',
    order: 17,
    title: '模板字串',
    description: '使用模板字串 ` ` 和 ${} 來組合文字，比 + 更方便！',
    difficulty: 2,
    xpReward: 160,
    coinReward: 45,
    concepts: ['模板字串', '字串插值'],
    hint: '使用反引號 ` 和 ${變數}',
    starterCode: '// 使用模板字串印出 "我是 XXX，今年 YY 歲"\nlet name = "小明";\nlet age = 15;\n',
    solution: 'let name = "小明";\nlet age = 15;\nconsole.log(`我是 ${name}，今年 ${age} 歲`);',
    testCases: [
      { input: '', expected: '我是 小明，今年 15 歲', description: '正確使用模板字串' },
      { input: '', expected: '我是 小明，今年 15 歲', description: '變數被正確插入' },
      { input: '', expected: '我是 小明，今年 15 歲', description: '格式完全匹配' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'text', 'math_number', 'text_print'],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-18',
    region: 'js-temple',
    order: 18,
    title: '箭頭函數',
    description: '箭頭函數 => 是更簡潔的函數寫法！',
    difficulty: 3,
    xpReward: 180,
    coinReward: 50,
    concepts: ['箭頭函數', 'ES6'],
    hint: 'const fn = (x) => x * 2',
    starterCode: '// 用箭頭函數創建 double，將輸入乘以 2\n// 印出 double(5)\n',
    solution: 'const double = (x) => x * 2;\nconsole.log(double(5));',
    testCases: [
      { input: '', expected: '10', description: '5 乘以 2 等於 10' },
      { input: '', expected: '10', description: '箭頭函數正確執行' },
      { input: '', expected: '10', description: '返回計算結果' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'calculation',
  },
  {
    id: 'js-19',
    region: 'js-temple',
    order: 19,
    title: '陣列 forEach',
    description: '使用 forEach 來遍歷陣列中的每個元素！',
    difficulty: 2,
    xpReward: 170,
    coinReward: 45,
    concepts: ['forEach', '回呼函數'],
    hint: 'array.forEach(item => { ... })',
    starterCode: '// 使用 forEach 印出陣列中的每個水果\nlet fruits = ["蘋果", "香蕉", "橘子"];\n',
    solution: 'let fruits = ["蘋果", "香蕉", "橘子"];\nfruits.forEach(fruit => {\n  console.log(fruit);\n});',
    testCases: [
      { input: '', expected: '蘋果\n香蕉\n橘子', description: '印出所有水果' },
      { input: '', expected: '蘋果\n香蕉\n橘子', description: '按陣列順序輸出' },
      { input: '', expected: '蘋果\n香蕉\n橘子', description: '共 3 行輸出' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-20',
    region: 'js-temple',
    order: 20,
    title: '陣列 map',
    description: 'map 可以將陣列中的每個元素轉換成新的值！',
    difficulty: 3,
    xpReward: 190,
    coinReward: 55,
    concepts: ['map', '陣列轉換'],
    hint: 'array.map(item => 新值)',
    starterCode: '// 使用 map 將 [1, 2, 3] 每個數字乘以 10\nlet numbers = [1, 2, 3];\n',
    solution: 'let numbers = [1, 2, 3];\nlet result = numbers.map(n => n * 10);\nconsole.log(result.join(","));',
    testCases: [
      { input: '', expected: '10,20,30', description: '正確轉換陣列' },
      { input: '', expected: '10,20,30', description: '每個元素乘以 10' },
      { input: '', expected: '10,20,30', description: '用逗號分隔輸出' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-21',
    region: 'js-temple',
    order: 21,
    title: '陣列 filter',
    description: 'filter 可以過濾出符合條件的元素！',
    difficulty: 3,
    xpReward: 200,
    coinReward: 55,
    concepts: ['filter', '陣列過濾'],
    hint: 'array.filter(item => 條件)',
    starterCode: '// 使用 filter 找出大於 5 的數字\nlet numbers = [1, 8, 3, 10, 2, 7];\n',
    solution: 'let numbers = [1, 8, 3, 10, 2, 7];\nlet result = numbers.filter(n => n > 5);\nconsole.log(result.join(","));',
    testCases: [
      { input: '', expected: '8,10,7', description: '正確過濾出大於 5 的數字' },
      { input: '', expected: '8,10,7', description: '保留原始順序' },
      { input: '', expected: '8,10,7', description: '只有 3 個數字符合' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-22',
    region: 'js-temple',
    order: 22,
    title: '陣列 reduce',
    description: 'reduce 可以將陣列「歸納」成單一值，例如加總！',
    difficulty: 4,
    xpReward: 220,
    coinReward: 60,
    concepts: ['reduce', '陣列歸納'],
    hint: 'array.reduce((累加, 當前) => 累加 + 當前, 初始值)',
    starterCode: '// 使用 reduce 計算 [1, 2, 3, 4, 5] 的總和\nlet numbers = [1, 2, 3, 4, 5];\n',
    solution: 'let numbers = [1, 2, 3, 4, 5];\nlet sum = numbers.reduce((acc, n) => acc + n, 0);\nconsole.log(sum);',
    testCases: [
      { input: '', expected: '15', description: '1+2+3+4+5 = 15' },
      { input: '', expected: '15', description: '使用 reduce 歸納' },
      { input: '', expected: '15', description: '初始值為 0' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'calculation',
  },
  {
    id: 'js-23',
    region: 'js-temple',
    order: 23,
    title: '解構賦值',
    description: '解構可以快速從陣列或物件中取出值！',
    difficulty: 3,
    xpReward: 200,
    coinReward: 55,
    concepts: ['解構賦值', 'ES6'],
    hint: 'const { name, age } = object 或 const [a, b] = array',
    starterCode: '// 使用解構從物件取出 name 和 level\nconst hero = { name: "艾爾", level: 25, hp: 100 };\n// 印出 name 和 level\n',
    solution: 'const hero = { name: "艾爾", level: 25, hp: 100 };\nconst { name, level } = hero;\nconsole.log(name);\nconsole.log(level);',
    testCases: [
      { input: '', expected: '艾爾\n25', description: '正確解構物件' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
  },
  {
    id: 'js-24',
    region: 'js-temple',
    order: 24,
    title: '展開運算符',
    description: '展開運算符 ... 可以展開陣列或物件！',
    difficulty: 3,
    xpReward: 210,
    coinReward: 55,
    concepts: ['展開運算符', 'spread'],
    hint: '[...arr1, ...arr2] 或 {...obj1, ...obj2}',
    starterCode: '// 使用展開運算符合併兩個陣列\nlet arr1 = [1, 2];\nlet arr2 = [3, 4];\n// 印出合併後的陣列\n',
    solution: 'let arr1 = [1, 2];\nlet arr2 = [3, 4];\nlet combined = [...arr1, ...arr2];\nconsole.log(combined.join(","));',
    testCases: [
      { input: '', expected: '1,2,3,4', description: '正確合併陣列' },
      { input: '', expected: '1,2,3,4', description: 'arr1 在前 arr2 在後' },
      { input: '', expected: '1,2,3,4', description: '共 4 個元素' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-25',
    region: 'js-temple',
    order: 25,
    title: '三元運算符',
    description: '三元運算符 ?: 是簡潔的條件表達式！',
    difficulty: 2,
    xpReward: 170,
    coinReward: 45,
    concepts: ['三元運算符', '條件表達式'],
    hint: '條件 ? 為真時的值 : 為假時的值',
    starterCode: '// 使用三元運算符判斷\n// 如果 score >= 60 印出 "及格"，否則 "不及格"\nlet score = 75;\n',
    solution: 'let score = 75;\nlet result = score >= 60 ? "及格" : "不及格";\nconsole.log(result);',
    testCases: [
      { input: '', expected: '及格', description: '75 分及格' },
      { input: '', expected: '及格', description: '大於等於 60 分' },
      { input: '', expected: '及格', description: '三元運算符結果' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-26',
    region: 'js-temple',
    order: 26,
    title: 'Promise 基礎',
    description: 'Promise 用來處理非同步操作，就像等待任務完成一樣！',
    difficulty: 4,
    xpReward: 250,
    coinReward: 70,
    concepts: ['Promise', '非同步'],
    hint: 'new Promise((resolve, reject) => { ... })',
    starterCode: '// 創建一個 Promise，1 秒後 resolve "完成"\n// 使用 .then() 印出結果\n// 為了測試，請同步執行\n',
    solution: 'let promise = Promise.resolve("完成");\npromise.then(result => {\n  console.log(result);\n});',
    testCases: [
      { input: '', expected: '完成', description: '正確處理 Promise' },
      { input: '', expected: '完成', description: 'resolve 的值被輸出' },
      { input: '', expected: '完成', description: 'then 回調執行' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-27',
    region: 'js-temple',
    order: 27,
    title: 'Async/Await',
    description: 'async/await 讓非同步程式碼看起來像同步！',
    difficulty: 4,
    xpReward: 260,
    coinReward: 75,
    concepts: ['async', 'await'],
    hint: 'async function fn() { const result = await promise; }',
    starterCode: '// 使用 async/await 取得 Promise 的值\n// 為了測試，請使用 Promise.resolve\n',
    solution: 'async function getData() {\n  const result = await Promise.resolve("資料載入完成");\n  console.log(result);\n}\ngetData();',
    testCases: [
      { input: '', expected: '資料載入完成', description: '正確使用 async/await' },
      { input: '', expected: '資料載入完成', description: 'await 等待 Promise' },
      { input: '', expected: '資料載入完成', description: '函數被呼叫' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-28',
    region: 'js-temple',
    order: 28,
    title: 'try/catch 錯誤處理',
    description: '使用 try/catch 來捕捉和處理錯誤！',
    difficulty: 3,
    xpReward: 220,
    coinReward: 60,
    concepts: ['try', 'catch', '錯誤處理'],
    hint: 'try { 可能出錯的程式 } catch (error) { 處理錯誤 }',
    starterCode: '// 使用 try/catch 捕捉錯誤\n// 嘗試解析不正確的 JSON\n',
    solution: 'try {\n  JSON.parse("這不是 JSON");\n} catch (error) {\n  console.log("發生錯誤");\n}',
    testCases: [
      { input: '', expected: '發生錯誤', description: '正確捕捉錯誤' },
      { input: '', expected: '發生錯誤', description: 'JSON.parse 拋出異常' },
      { input: '', expected: '發生錯誤', description: 'catch 區塊執行' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-29',
    region: 'js-temple',
    order: 29,
    title: 'Class 類別',
    description: '類別是創建物件的藍圖！學習使用 class 語法。',
    difficulty: 4,
    xpReward: 270,
    coinReward: 80,
    concepts: ['class', '建構函數', '方法'],
    hint: 'class 名稱 { constructor() {} 方法() {} }',
    starterCode: '// 創建 Hero 類別\n// 有 name 屬性和 greet() 方法\n// greet 印出 "我是 XXX"\n',
    solution: 'class Hero {\n  constructor(name) {\n    this.name = name;\n  }\n  greet() {\n    console.log(`我是 ${this.name}`);\n  }\n}\nconst hero = new Hero("艾爾");\nhero.greet();',
    testCases: [
      { input: '', expected: '我是 艾爾', description: '正確創建類別和呼叫方法' },
      { input: '', expected: '我是 艾爾', description: 'constructor 設定 name' },
      { input: '', expected: '我是 艾爾', description: 'greet 方法正確執行' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
  },
  {
    id: 'js-30',
    region: 'js-temple',
    order: 30,
    title: '⚔️ JS 神殿守護者 BOSS',
    description: '神殿守護者出現！展示你的 JavaScript 技能吧！',
    difficulty: 5,
    xpReward: 400,
    coinReward: 150,
    concepts: ['綜合應用'],
    hint: '結合陣列方法、物件、類別來解決問題',
    starterCode: '// 創建一個簡單的戰鬥系統\n// 1. 創建 Character 類別，有 name, hp, attack 屬性\n// 2. 有 attackEnemy(enemy) 方法，減少敵人 hp\n// 3. 創建勇者(hp:100, attack:25) 和 BOSS(hp:80, attack:15)\n// 4. 勇者攻擊 BOSS，印出 BOSS 剩餘 HP\n',
    solution: 'class Character {\n  constructor(name, hp, attack) {\n    this.name = name;\n    this.hp = hp;\n    this.attack = attack;\n  }\n  attackEnemy(enemy) {\n    enemy.hp -= this.attack;\n  }\n}\nconst hero = new Character("勇者", 100, 25);\nconst boss = new Character("BOSS", 80, 15);\nhero.attackEnemy(boss);\nconsole.log(boss.hp);',
    testCases: [
      { input: '', expected: '55', description: 'BOSS 被攻擊後剩 55 HP' },
      { input: '', expected: '55', description: '確認攻擊計算正確' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'javascript',
    levelType: 'output',
    isBoss: true,
  },
];

// ===== Python 城堡 (關卡 31-45) =====
const pythonCastleLevels: Level[] = [
  {
    id: 'python-31',
    region: 'python-castle',
    order: 31,
    title: 'Python 城門',
    description: '歡迎來到 Python 城堡！Python 是一個優雅且強大的語言。',
    difficulty: 2,
    xpReward: 150,
    coinReward: 40,
    concepts: ['print', 'Python 基礎'],
    hint: 'print("文字") 印出內容',
    starterCode: '# 使用 print 印出 "歡迎來到 Python 城堡"\n',
    solution: 'print("歡迎來到 Python 城堡")',
    testCases: [
      { input: '', expected: '歡迎來到 Python 城堡', description: '正確印出歡迎訊息' },
      { input: '', expected: '歡迎來到 Python 城堡', description: '使用 print 函數' },
      { input: '', expected: '歡迎來到 Python 城堡', description: '字串完全匹配' }
    ],
    allowedBlocks: ['text_print', 'text'],
    editorMode: 'both',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-32',
    region: 'python-castle',
    order: 32,
    title: '縮排聖殿',
    description: 'Python 使用縮排來定義程式區塊，這和其他語言不同！',
    difficulty: 2,
    xpReward: 160,
    coinReward: 45,
    concepts: ['縮排', 'if'],
    hint: 'Python 使用 4 個空格或 Tab 來縮排',
    starterCode: '# 如果 level > 5，印出 "可以進入"\nlevel = 10\n',
    solution: 'level = 10\nif level > 5:\n    print("可以進入")',
    testCases: [
      { input: '', expected: '可以進入', description: '正確使用縮排' },
      { input: '', expected: '可以進入', description: 'level 10 > 5' },
      { input: '', expected: '可以進入', description: 'if 條件成立' }
    ],
    allowedBlocks: ['variables_set', 'variables_get', 'math_number', 'controls_if', 'logic_compare', 'text_print', 'text'],
    editorMode: 'both',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-33',
    region: 'python-castle',
    order: 33,
    title: '列表魔法',
    description: 'Python 的列表（list）非常強大！學習基本操作。',
    difficulty: 2,
    xpReward: 170,
    coinReward: 45,
    concepts: ['list', '列表操作'],
    hint: '使用 [] 創建列表，append() 添加元素',
    starterCode: '# 創建一個列表 items，包含 "劍" 和 "盾"\n# 添加 "藥水"\n# 印出列表\n',
    solution: 'items = ["劍", "盾"]\nitems.append("藥水")\nprint(items)',
    testCases: [
      { input: '', expected: "['劍', '盾', '藥水']", description: '正確操作列表' },
      { input: '', expected: "['劍', '盾', '藥水']", description: 'append 添加元素' },
      { input: '', expected: "['劍', '盾', '藥水']", description: '列表有 3 個元素' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-34',
    region: 'python-castle',
    order: 34,
    title: '字典寶藏',
    description: '字典（dict）用鍵值對存儲資料，就像有標籤的寶藏！',
    difficulty: 3,
    xpReward: 180,
    coinReward: 50,
    concepts: ['dict', '字典'],
    hint: '使用 {} 創建字典，key: value 定義項目',
    starterCode: '# 創建勇者字典，包含 name 和 level\n# 印出勇者的名字\n',
    solution: 'hero = {"name": "艾爾", "level": 10}\nprint(hero["name"])',
    testCases: [
      { input: '', expected: '艾爾', description: '正確存取字典' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
  },
  {
    id: 'python-35',
    region: 'python-castle',
    order: 35,
    title: 'for 迴圈',
    description: 'Python 的 for 迴圈簡潔優雅！',
    difficulty: 2,
    xpReward: 170,
    coinReward: 45,
    concepts: ['for', 'range'],
    hint: 'for i in range(5) 會從 0 到 4',
    starterCode: '# 使用 for 印出 1 到 5\n',
    solution: 'for i in range(1, 6):\n    print(i)',
    testCases: [
      { input: '', expected: '1\n2\n3\n4\n5', description: '印出 1 到 5' },
      { input: '', expected: '1\n2\n3\n4\n5', description: 'range(1, 6) 從 1 到 5' },
      { input: '', expected: '1\n2\n3\n4\n5', description: '共 5 行輸出' }
    ],
    allowedBlocks: ['controls_for', 'variables_get', 'math_number', 'text_print'],
    editorMode: 'both',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-36',
    region: 'python-castle',
    order: 36,
    title: '列表生成式',
    description: 'Python 獨特的列表生成式，一行創建列表！',
    difficulty: 3,
    xpReward: 200,
    coinReward: 55,
    concepts: ['list comprehension'],
    hint: '[表達式 for 變數 in 可迭代物]',
    starterCode: '# 使用列表生成式創建 1-5 的平方\n# [1, 4, 9, 16, 25]\n',
    solution: 'squares = [x**2 for x in range(1, 6)]\nprint(squares)',
    testCases: [
      { input: '', expected: '[1, 4, 9, 16, 25]', description: '正確使用列表生成式' },
      { input: '', expected: '[1, 4, 9, 16, 25]', description: '計算 1-5 的平方' },
      { input: '', expected: '[1, 4, 9, 16, 25]', description: '一行創建列表' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-37',
    region: 'python-castle',
    order: 37,
    title: '函式工坊',
    description: '在 Python 中定義函式使用 def 關鍵字！',
    difficulty: 3,
    xpReward: 190,
    coinReward: 50,
    concepts: ['def', '函式'],
    hint: 'def 函式名(參數): 然後縮排',
    starterCode: '# 定義函式 greet，接受 name 參數\n# 印出 "你好, XXX"\n# 呼叫 greet("勇者")\n',
    solution: 'def greet(name):\n    print(f"你好, {name}")\n\ngreet("勇者")',
    testCases: [
      { input: '', expected: '你好, 勇者', description: '正確定義和呼叫函式' },
      { input: '', expected: '你好, 勇者', description: '參數傳遞正確' },
      { input: '', expected: '你好, 勇者', description: 'f-string 格式化' }
    ],
    allowedBlocks: ['procedures_defnoreturn', 'procedures_callnoreturn', 'text_print', 'text'],
    editorMode: 'both',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-38',
    region: 'python-castle',
    order: 38,
    title: 'f-string 格式化',
    description: 'f-string 是 Python 3.6+ 的字串格式化方式！',
    difficulty: 2,
    xpReward: 170,
    coinReward: 45,
    concepts: ['f-string', '字串格式化'],
    hint: 'f"文字 {變數}" 直接插入變數',
    starterCode: '# 使用 f-string 印出 "勇者 XXX 的等級是 YY"\nname = "艾爾"\nlevel = 25\n',
    solution: 'name = "艾爾"\nlevel = 25\nprint(f"勇者 {name} 的等級是 {level}")',
    testCases: [
      { input: '', expected: '勇者 艾爾 的等級是 25', description: '正確使用 f-string' },
      { input: '', expected: '勇者 艾爾 的等級是 25', description: '變數插入正確' },
      { input: '', expected: '勇者 艾爾 的等級是 25', description: '格式完全匹配' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-39',
    region: 'python-castle',
    order: 39,
    title: '類別學院',
    description: 'Python 的類別使用 class 關鍵字定義！',
    difficulty: 4,
    xpReward: 240,
    coinReward: 70,
    concepts: ['class', '__init__'],
    hint: 'class 類別名: def __init__(self): ...',
    starterCode: '# 創建 Hero 類別\n# __init__ 設定 name 屬性\n# 創建實例並印出 name\n',
    solution: 'class Hero:\n    def __init__(self, name):\n        self.name = name\n\nhero = Hero("艾爾")\nprint(hero.name)',
    testCases: [
      { input: '', expected: '艾爾', description: '正確創建類別' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
  },
  {
    id: 'python-40',
    region: 'python-castle',
    order: 40,
    title: '繼承殿堂',
    description: '類別可以繼承其他類別的屬性和方法！',
    difficulty: 4,
    xpReward: 260,
    coinReward: 75,
    concepts: ['繼承', 'super()'],
    hint: 'class 子類(父類): ...',
    starterCode: '# Character 有 name 屬性\n# Hero 繼承 Character，增加 level 屬性\n',
    solution: 'class Character:\n    def __init__(self, name):\n        self.name = name\n\nclass Hero(Character):\n    def __init__(self, name, level):\n        super().__init__(name)\n        self.level = level\n\nhero = Hero("艾爾", 10)\nprint(f"{hero.name} Lv.{hero.level}")',
    testCases: [
      { input: '', expected: '艾爾 Lv.10', description: '正確使用繼承' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
  },
  {
    id: 'python-41',
    region: 'python-castle',
    order: 41,
    title: '例外處理塔',
    description: '使用 try/except 處理可能發生的錯誤！',
    difficulty: 3,
    xpReward: 210,
    coinReward: 60,
    concepts: ['try', 'except'],
    hint: 'try: ... except: ...',
    starterCode: '# 嘗試將 "abc" 轉成整數\n# 發生錯誤時印出 "轉換失敗"\n',
    solution: 'try:\n    num = int("abc")\nexcept:\n    print("轉換失敗")',
    testCases: [
      { input: '', expected: '轉換失敗', description: '正確處理例外' },
      { input: '', expected: '轉換失敗', description: 'int() 拋出 ValueError' },
      { input: '', expected: '轉換失敗', description: 'except 區塊執行' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-42',
    region: 'python-castle',
    order: 42,
    title: 'Lambda 函式',
    description: 'Lambda 是匿名函式的簡潔寫法！',
    difficulty: 3,
    xpReward: 220,
    coinReward: 60,
    concepts: ['lambda'],
    hint: 'lambda 參數: 表達式',
    starterCode: '# 使用 lambda 創建平方函式\n# 印出 5 的平方\n',
    solution: 'square = lambda x: x ** 2\nprint(square(5))',
    testCases: [
      { input: '', expected: '25', description: '正確使用 lambda' },
      { input: '', expected: '25', description: '5 ** 2 = 25' },
      { input: '', expected: '25', description: '匿名函數執行' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'calculation',
  },
  {
    id: 'python-43',
    region: 'python-castle',
    order: 43,
    title: 'map 與 filter',
    description: 'map 和 filter 是處理列表的好工具！',
    difficulty: 3,
    xpReward: 230,
    coinReward: 65,
    concepts: ['map', 'filter'],
    hint: 'list(map(函式, 列表)) 或 list(filter(函式, 列表))',
    starterCode: '# 使用 filter 過濾出偶數\nnumbers = [1, 2, 3, 4, 5, 6]\n',
    solution: 'numbers = [1, 2, 3, 4, 5, 6]\nevens = list(filter(lambda x: x % 2 == 0, numbers))\nprint(evens)',
    testCases: [
      { input: '', expected: '[2, 4, 6]', description: '正確過濾偶數' },
      { input: '', expected: '[2, 4, 6]', description: 'filter + lambda' },
      { input: '', expected: '[2, 4, 6]', description: '共 3 個偶數' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-44',
    region: 'python-castle',
    order: 44,
    title: '裝飾器工藝',
    description: '裝飾器可以增強函式的功能！',
    difficulty: 5,
    xpReward: 280,
    coinReward: 85,
    concepts: ['decorator'],
    hint: '@裝飾器 放在函式定義上方',
    starterCode: '# 創建一個簡單裝飾器，在函式前後印出訊息\n',
    solution: 'def my_decorator(func):\n    def wrapper():\n        print("開始")\n        func()\n        print("結束")\n    return wrapper\n\n@my_decorator\ndef say_hello():\n    print("你好")\n\nsay_hello()',
    testCases: [
      { input: '', expected: '開始\n你好\n結束', description: '正確使用裝飾器' },
      { input: '', expected: '開始\n你好\n結束', description: 'wrapper 包裝原函數' },
      { input: '', expected: '開始\n你好\n結束', description: '前後增強功能' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
  },
  {
    id: 'python-45',
    region: 'python-castle',
    order: 45,
    title: '🏰 Python 城主 BOSS',
    description: '城主出現了！展示你的 Python 功力吧！',
    difficulty: 5,
    xpReward: 500,
    coinReward: 200,
    concepts: ['綜合應用'],
    hint: '結合類別、列表生成式、裝飾器等技巧',
    starterCode: '# 創建一個 RPG 戰鬥系統\n# 1. Character 類別：name, hp, attack\n# 2. battle(hero, enemy) 函式：勇者攻擊敵人\n# 3. 勇者攻擊 BOSS，印出 BOSS 剩餘 HP\n',
    solution: 'class Character:\n    def __init__(self, name, hp, attack):\n        self.name = name\n        self.hp = hp\n        self.attack = attack\n\ndef battle(attacker, defender):\n    defender.hp -= attacker.attack\n    return defender.hp\n\nhero = Character("勇者", 100, 30)\nboss = Character("城主", 120, 20)\nremaining = battle(hero, boss)\nprint(remaining)',
    testCases: [
      { input: '', expected: '90', description: 'BOSS 被攻擊後剩 90 HP' },
      { input: '', expected: '90', description: '確認戰鬥計算正確' },
      { input: '', expected: '90', description: '120 HP - 30 attack = 90 HP' }
    ],
    allowedBlocks: [],
    editorMode: 'code',
    language: 'python',
    levelType: 'output',
    isBoss: true,
  },
];

// 合併所有關卡
export const allLevels: Level[] = [
  ...logicForestLevels,
  ...jsTempleLevels,
  ...pythonCastleLevels,
];

// 依區域分類
export const levelsByRegion: Record<string, Level[]> = {
  'logic-forest': logicForestLevels,
  'js-temple': jsTempleLevels,
  'python-castle': pythonCastleLevels,
};

// 依 ID 索引
export const levelsById: Record<string, Level> = allLevels.reduce((acc, level) => {
  acc[level.id] = level;
  return acc;
}, {} as Record<string, Level>);

// 取得關卡
export function getLevel(id: string): Level | undefined {
  return levelsById[id];
}

// 取得區域關卡
export function getRegionLevels(region: string): Level[] {
  return levelsByRegion[region] || [];
}

// 取得下一關
export function getNextLevel(currentId: string): Level | undefined {
  const current = levelsById[currentId];
  if (!current) return undefined;
  
  const regionLevels = levelsByRegion[current.region];
  const nextIndex = regionLevels.findIndex(l => l.id === currentId) + 1;
  
  if (nextIndex < regionLevels.length) {
    return regionLevels[nextIndex];
  }
  
  // 跳到下一個區域
  const regions = ['logic-forest', 'js-temple', 'python-castle'];
  const currentRegionIndex = regions.indexOf(current.region);
  if (currentRegionIndex < regions.length - 1) {
    return levelsByRegion[regions[currentRegionIndex + 1]][0];
  }
  
  return undefined;
}

export default allLevels;
