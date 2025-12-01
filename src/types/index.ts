// ===== 玩家相關型別 =====
export interface Player {
  id?: number;
  name: string;
  level: number;
  xp: number;
  coins: number;
  avatar: AvatarConfig;
  // 擴展屬性
  inventory?: string[];              // 擁有的物品 ID 列表
  equipment?: Record<string, string>; // 裝備欄位 -> 物品 ID
  achievements?: string[];           // 已解鎖的成就 ID 列表
  completedLevels?: number[];        // 已完成的關卡 ID 列表
  levelStars?: Record<number, number>; // 關卡 ID -> 星星數
  totalStars?: number;               // 總星星數
  character?: CharacterConfig;       // 角色外觀設定
  createdAt: Date;
  updatedAt: Date;
}

export interface CharacterConfig {
  bodyType: 'type1' | 'type2' | 'type3';
  skinColor: string;
  hairStyle: string;
  hairColor: string;
  eyeColor: string;
  outfit: string;
}

export interface AvatarConfig {
  gender: 'male' | 'female';
  skinTone: number; // 1-6
  hairStyle: number; // 1-10
  hairColor: number; // 1-8
}

// ===== 進度相關型別 =====
export interface Progress {
  id?: number;
  levelId: string;
  stars: number; // 1-3
  completed: boolean;
  bestCode: string;
  attempts: number;
  completedAt?: Date;
}

// ===== 成就相關型別 =====
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Achievement {
  id?: number;
  achievementId: string;
  unlockedAt: Date;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: AchievementRarity;
  condition: AchievementCondition;
}

export interface AchievementCondition {
  type: 'levels_completed' | 'stars_earned' | 'streak' | 'coins_earned' | 'equipment_owned' | 'special';
  target: number;
  region?: 'forest' | 'temple' | 'castle';
}

// ===== 裝備相關型別 =====
export type EquipmentSlot = 'hat' | 'outfit' | 'accessory' | 'wand' | 'mount';
export type EquipmentRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Equipment {
  id?: number;
  itemId: string;
  equipped: boolean;
  purchasedAt: Date;
}

export interface EquipmentDefinition {
  id: string;
  name: string;
  description: string;
  slot: EquipmentSlot;
  rarity: EquipmentRarity;
  price: number;
  icon: string;
  unlockLevel?: number;
}

// ===== 每日登入相關型別 =====
export interface DailyLogin {
  id?: number;
  date: string; // YYYY-MM-DD
  day: number; // 連續登入天數 1-7
  rewardClaimed: boolean;
}

export interface DailyReward {
  day: number;
  type: 'coins' | 'xp' | 'equipment' | 'mystery';
  amount?: number;
  itemId?: string;
}

// ===== 關卡相關型別 =====
export type Region = 'forest' | 'temple' | 'castle' | 'logic-forest' | 'js-temple' | 'python-castle';
export type MapRegion = 'logic-forest' | 'js-temple' | 'python-castle';
export type Language = 'javascript' | 'python';
export type EditorMode = 'blockly' | 'code' | 'both';
export type LevelType = 'movement' | 'output' | 'calculation';

// ===== 地圖配置型別 =====
export const TileType = {
  EMPTY: 0,
  FLOOR: 1,
  WALL: 2,
  START: 3,
  GOAL: 4,
  COLLECTIBLE: 5,
  OBSTACLE: 6,
} as const;

export type TileTypeValue = typeof TileType[keyof typeof TileType];

export interface MapTile {
  x: number;
  y: number;
  type: TileTypeValue;
}

export interface MapCollectible {
  x: number;
  y: number;
  type: 'gem' | 'coin' | 'star';
}

export interface MapConfig {
  gridWidth: number;
  gridHeight: number;
  tiles: MapTile[];
  start: {
    x: number;
    y: number;
    direction?: number; // 0=上, 1=右, 2=下, 3=左
  };
  goal: {
    x: number;
    y: number;
  };
  collectibles?: MapCollectible[];
  theme?: 'forest' | 'temple' | 'castle';
}

export interface Level {
  id: string;
  region: Region;
  order: number;
  title: string;
  description: string;
  difficulty: number;
  xpReward: number;
  coinReward: number;
  concepts: string[];
  hint: string;
  starterCode: string;
  solution: string;
  testCases: TestCase[];
  allowedBlocks: string[];
  editorMode: EditorMode;
  language: Language;
  // 關卡類型：movement(移動類需要地圖) | output(純輸出) | calculation(計算類)
  levelType?: LevelType;
  // 是否為 BOSS 關卡
  isBoss?: boolean;
  // 遊戲地圖配置（可選，用於互動式關卡）
  mapConfig?: MapConfig;
  // 可選舊欄位（向後兼容）
  name?: string;
  story?: string;
  instructions?: string;
  starterBlocklyXml?: string;
  hints?: string[];
}

export interface TestCase {
  input: string;
  expected: string;
  description: string;
  // 舊欄位兼容
  id?: string;
  expectedOutput?: string;
  hidden?: boolean;
}

export interface LevelResult {
  levelId: string;
  passed: boolean;
  stars: number;
  testResults: TestCaseResult[];
  executionTime: number;
  code: string;
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  error?: string;
}

// ===== 吉祥物相關型別 =====
export type MascotMood = 'happy' | 'thinking' | 'surprised' | 'encouraging' | 'celebrating';

export interface MascotDialog {
  id: string;
  trigger: 'welcome' | 'level_start' | 'hint' | 'success' | 'fail' | 'achievement' | 'daily' | 'idle';
  mood: MascotMood;
  text: string;
  voiceFile?: string;
}

// ===== 設定相關型別 =====
export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number; // 0-1
  language: 'zh-TW' | 'zh-CN' | 'en';
  editorMode: EditorMode;
  pythonEnabled: boolean; // 輕量模式開關
}

// ===== 程式執行相關型別 =====
export interface CodeExecutionRequest {
  code: string;
  language: Language;
  timeout?: number;
  testCases?: TestCase[];
}

export interface CodeExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
  testResults?: TestCaseResult[];
}

// ===== 通用型別 =====
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
