/**
 * 教學系統資料和類型定義
 */

// 教學步驟類型
export interface TutorialStep {
  id: string;
  title: string;
  content: string;
  targetSelector?: string; // 指向的 DOM 元素選擇器
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  mascotMood?: 'happy' | 'thinking' | 'encouraging' | 'celebrating';
  action?: 'highlight' | 'pulse' | 'arrow';
  nextCondition?: 'click' | 'auto' | 'code' | 'run';
  autoAdvanceDelay?: number; // 自動前進的延遲（毫秒）
}

// 教學序列類型
export interface TutorialSequence {
  id: string;
  name: string;
  steps: TutorialStep[];
  isCompleted?: boolean;
}

// 預定義教學序列
export const TUTORIAL_SEQUENCES: Record<string, TutorialSequence> = {
  // 第一關強制教學
  'level-1-intro': {
    id: 'level-1-intro',
    name: '歡迎來到程式冒險王國',
    steps: [
      {
        id: 'welcome',
        title: '歡迎，勇敢的冒險者！',
        content: '我是愛米，你的程式魔法導師！我會陪著你一起學習程式設計的奧秘。',
        position: 'center',
        mascotMood: 'happy',
        nextCondition: 'click',
      },
      {
        id: 'game-area',
        title: '這是遊戲區域',
        content: '看到那個小角色了嗎？你需要用程式碼控制它走到終點的旗子！',
        targetSelector: '.game-canvas',
        position: 'right',
        mascotMood: 'encouraging',
        action: 'highlight',
      },
      {
        id: 'code-editor',
        title: '這是程式編輯器',
        content: '在這裡輸入你的程式碼。試著輸入 moveForward(3); 讓角色向前走 3 步！',
        targetSelector: '.editor-container',
        position: 'left',
        mascotMood: 'thinking',
        action: 'highlight',
      },
      {
        id: 'run-button',
        title: '執行按鈕',
        content: '寫好程式碼後，點擊這個按鈕來執行！看看角色會怎麼動。',
        targetSelector: '.run-button',
        position: 'top',
        mascotMood: 'encouraging',
        action: 'pulse',
      },
      {
        id: 'hint',
        title: '需要幫助嗎？',
        content: '如果卡關了，可以點擊「提示」按鈕。現在，開始你的冒險吧！',
        position: 'center',
        mascotMood: 'celebrating',
        nextCondition: 'click',
      },
    ],
  },
  
  // JavaScript 神殿入口教學 (第16關)
  'js-temple-intro': {
    id: 'js-temple-intro',
    name: '歡迎來到 JavaScript 神殿',
    steps: [
      {
        id: 'welcome-temple',
        title: '🏛️ 歡迎來到 JavaScript 神殿！',
        content: '恭喜你完成邏輯森林！現在我們要學習更強大的 JavaScript 魔法了！',
        position: 'center',
        mascotMood: 'celebrating',
        nextCondition: 'click',
      },
      {
        id: 'new-concepts',
        title: '新的程式概念',
        content: '在神殿中，你會學到模板字串、箭頭函數、陣列方法等進階技巧。這些是現代 JavaScript 開發者必備的技能！',
        position: 'center',
        mascotMood: 'encouraging',
        nextCondition: 'click',
      },
      {
        id: 'editor-mode',
        title: '程式碼編輯器',
        content: '神殿的關卡會更多使用程式碼編輯器。你可以隨時切換到積木模式來輔助理解。',
        targetSelector: '.editor-container',
        position: 'left',
        mascotMood: 'thinking',
        action: 'highlight',
      },
      {
        id: 'ready',
        title: '準備好了嗎？',
        content: '讓我們一起探索 JavaScript 的奧秘吧！記住，遇到困難時可以隨時點擊提示。',
        position: 'center',
        mascotMood: 'happy',
        nextCondition: 'click',
      },
    ],
  },
  
  // Python 城堡入口教學 (第31關)
  'python-castle-intro': {
    id: 'python-castle-intro',
    name: '歡迎來到 Python 城堡',
    steps: [
      {
        id: 'welcome-castle',
        title: '🏰 歡迎來到 Python 城堡！',
        content: '太棒了！你已經掌握了 JavaScript，現在讓我們學習另一種強大的程式語言 - Python！',
        position: 'center',
        mascotMood: 'celebrating',
        nextCondition: 'click',
      },
      {
        id: 'python-intro',
        title: 'Python 是什麼？',
        content: 'Python 是一種簡潔優雅的程式語言，廣泛用於人工智慧、數據分析和網站開發。它的語法非常接近英文！',
        position: 'center',
        mascotMood: 'thinking',
        nextCondition: 'click',
      },
      {
        id: 'python-syntax',
        title: '注意縮排',
        content: 'Python 使用縮排（空格）來表示程式碼的結構，這和 JavaScript 的大括號不同。記得保持縮排一致！',
        position: 'center',
        mascotMood: 'encouraging',
        nextCondition: 'click',
      },
      {
        id: 'language-switch',
        title: '語言切換',
        content: '在程式碼編輯器上方，你可以看到語言選擇。Python 關卡會自動選擇 Python 語言。',
        targetSelector: '.editor-container',
        position: 'left',
        mascotMood: 'happy',
        action: 'highlight',
      },
      {
        id: 'python-ready',
        title: '開始 Python 之旅！',
        content: '準備好學習你的第二種程式語言了嗎？讓我們開始吧！🐍',
        position: 'center',
        mascotMood: 'celebrating',
        nextCondition: 'click',
      },
    ],
  },
  
  // 錯誤提示教學
  'error-hints': {
    id: 'error-hints',
    name: '錯誤提示',
    steps: [
      {
        id: 'error-occurred',
        title: '哎呀，出錯了！',
        content: '別擔心，錯誤是學習的好機會！讓我們看看哪裡出問題了。',
        position: 'center',
        mascotMood: 'encouraging',
      },
    ],
  },
  
  // 積木編輯器教學
  'blockly-intro': {
    id: 'blockly-intro',
    name: '積木編輯器教學',
    steps: [
      {
        id: 'blockly-welcome',
        title: '🧱 積木編輯器',
        content: '積木編輯器讓你用拖放的方式學習程式設計，不需要記住複雜的語法！',
        position: 'center',
        mascotMood: 'happy',
        nextCondition: 'click',
      },
      {
        id: 'blockly-toolbox',
        title: '積木工具箱',
        content: '左邊是積木工具箱，包含各種可用的程式積木。點擊類別展開，然後拖動積木到工作區。',
        targetSelector: '.blocklyToolboxDiv',
        position: 'right',
        mascotMood: 'encouraging',
        action: 'highlight',
      },
      {
        id: 'blockly-workspace',
        title: '工作區',
        content: '把積木拖到這裡，像拼圖一樣組合起來。積木會自動生成對應的程式碼！',
        targetSelector: '.blocklyWorkspace',
        position: 'left',
        mascotMood: 'thinking',
        action: 'highlight',
      },
      {
        id: 'blockly-ready',
        title: '試試看！',
        content: '現在試著拖動一個「向前走」積木到工作區，然後點擊執行看看效果！',
        position: 'center',
        mascotMood: 'celebrating',
        nextCondition: 'click',
      },
    ],
  },
};
