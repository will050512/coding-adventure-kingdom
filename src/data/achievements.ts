/**
 * 成就系統定義
 * 25 種成就徽章
 */

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'progress' | 'skill' | 'collection' | 'special';
  condition: {
    type: 'levels_completed' | 'stars_earned' | 'perfect_levels' | 'region_completed' | 
          'coins_earned' | 'xp_earned' | 'streak_days' | 'first_clear' | 'speed_run' |
          'no_hint' | 'language_switch' | 'boss_defeat';
    value: number;
    region?: string;
  };
  reward: {
    coins: number;
    xp: number;
    item?: string;
  };
}

export const achievements: Achievement[] = [
  // ===== 進度成就 (Progress) =====
  {
    id: 'first-step',
    name: '初次啟程',
    description: '完成第一個關卡',
    icon: '👣',
    rarity: 'common',
    category: 'progress',
    condition: { type: 'levels_completed', value: 1 },
    reward: { coins: 50, xp: 100 },
  },
  {
    id: 'getting-started',
    name: '嶄露頭角',
    description: '完成 5 個關卡',
    icon: '🌱',
    rarity: 'common',
    category: 'progress',
    condition: { type: 'levels_completed', value: 5 },
    reward: { coins: 100, xp: 200 },
  },
  {
    id: 'apprentice',
    name: '見習冒險者',
    description: '完成 15 個關卡',
    icon: '📚',
    rarity: 'rare',
    category: 'progress',
    condition: { type: 'levels_completed', value: 15 },
    reward: { coins: 300, xp: 500 },
  },
  {
    id: 'adventurer',
    name: '正式冒險者',
    description: '完成 30 個關卡',
    icon: '⚔️',
    rarity: 'epic',
    category: 'progress',
    condition: { type: 'levels_completed', value: 30 },
    reward: { coins: 500, xp: 800 },
  },
  {
    id: 'master',
    name: '程式大師',
    description: '完成全部 45 個關卡',
    icon: '👑',
    rarity: 'legendary',
    category: 'progress',
    condition: { type: 'levels_completed', value: 45 },
    reward: { coins: 1000, xp: 2000, item: 'legendary-staff' },
  },

  // ===== 區域成就 =====
  {
    id: 'forest-explorer',
    name: '森林探險家',
    description: '完成邏輯森林所有關卡',
    icon: '🌲',
    rarity: 'rare',
    category: 'progress',
    condition: { type: 'region_completed', value: 15, region: 'logic-forest' },
    reward: { coins: 400, xp: 600, item: 'forest-cape' },
  },
  {
    id: 'temple-guardian',
    name: '神殿守衛',
    description: '完成 JS 神殿所有關卡',
    icon: '🏛️',
    rarity: 'epic',
    category: 'progress',
    condition: { type: 'region_completed', value: 15, region: 'js-temple' },
    reward: { coins: 600, xp: 900, item: 'temple-armor' },
  },
  {
    id: 'castle-knight',
    name: '城堡騎士',
    description: '完成 Python 城堡所有關卡',
    icon: '🏰',
    rarity: 'legendary',
    category: 'progress',
    condition: { type: 'region_completed', value: 15, region: 'python-castle' },
    reward: { coins: 800, xp: 1200, item: 'castle-sword' },
  },

  // ===== 技能成就 (Skill) =====
  {
    id: 'star-collector',
    name: '星星收集者',
    description: '累計獲得 50 顆星',
    icon: '⭐',
    rarity: 'common',
    category: 'skill',
    condition: { type: 'stars_earned', value: 50 },
    reward: { coins: 150, xp: 300 },
  },
  {
    id: 'star-hunter',
    name: '獵星者',
    description: '累計獲得 100 顆星',
    icon: '🌟',
    rarity: 'rare',
    category: 'skill',
    condition: { type: 'stars_earned', value: 100 },
    reward: { coins: 400, xp: 600 },
  },
  {
    id: 'perfectionist',
    name: '完美主義者',
    description: '在 10 個關卡獲得 3 星',
    icon: '💫',
    rarity: 'rare',
    category: 'skill',
    condition: { type: 'perfect_levels', value: 10 },
    reward: { coins: 350, xp: 500 },
  },
  {
    id: 'flawless',
    name: '無懈可擊',
    description: '在 30 個關卡獲得 3 星',
    icon: '✨',
    rarity: 'legendary',
    category: 'skill',
    condition: { type: 'perfect_levels', value: 30 },
    reward: { coins: 1000, xp: 1500, item: 'perfect-crown' },
  },
  {
    id: 'speed-demon',
    name: '閃電快手',
    description: '在 30 秒內完成一個關卡',
    icon: '⚡',
    rarity: 'rare',
    category: 'skill',
    condition: { type: 'speed_run', value: 30 },
    reward: { coins: 200, xp: 350 },
  },
  {
    id: 'no-hints',
    name: '獨立思考者',
    description: '連續 10 關不使用提示',
    icon: '🧠',
    rarity: 'epic',
    category: 'skill',
    condition: { type: 'no_hint', value: 10 },
    reward: { coins: 500, xp: 700 },
  },

  // ===== 收集成就 (Collection) =====
  {
    id: 'coin-saver',
    name: '小富翁',
    description: '累計獲得 1000 金幣',
    icon: '💰',
    rarity: 'common',
    category: 'collection',
    condition: { type: 'coins_earned', value: 1000 },
    reward: { coins: 100, xp: 200 },
  },
  {
    id: 'wealthy',
    name: '大富翁',
    description: '累計獲得 5000 金幣',
    icon: '🏆',
    rarity: 'rare',
    category: 'collection',
    condition: { type: 'coins_earned', value: 5000 },
    reward: { coins: 500, xp: 600 },
  },
  {
    id: 'millionaire',
    name: '程式富豪',
    description: '累計獲得 10000 金幣',
    icon: '💎',
    rarity: 'legendary',
    category: 'collection',
    condition: { type: 'coins_earned', value: 10000 },
    reward: { coins: 1000, xp: 1000, item: 'golden-dragon' },
  },
  {
    id: 'xp-hunter',
    name: '經驗獵人',
    description: '累計獲得 5000 經驗值',
    icon: '📈',
    rarity: 'rare',
    category: 'collection',
    condition: { type: 'xp_earned', value: 5000 },
    reward: { coins: 300, xp: 500 },
  },

  // ===== 特殊成就 (Special) =====
  {
    id: 'daily-learner',
    name: '每日學習者',
    description: '連續登入 7 天',
    icon: '📅',
    rarity: 'common',
    category: 'special',
    condition: { type: 'streak_days', value: 7 },
    reward: { coins: 200, xp: 300 },
  },
  {
    id: 'dedicated',
    name: '學習達人',
    description: '連續登入 30 天',
    icon: '🔥',
    rarity: 'epic',
    category: 'special',
    condition: { type: 'streak_days', value: 30 },
    reward: { coins: 800, xp: 1000, item: 'dedication-badge' },
  },
  {
    id: 'forest-boss',
    name: '森林守護者剋星',
    description: '打敗邏輯森林 BOSS',
    icon: '🐺',
    rarity: 'rare',
    category: 'special',
    condition: { type: 'boss_defeat', value: 1, region: 'logic-forest' },
    reward: { coins: 300, xp: 500 },
  },
  {
    id: 'temple-boss',
    name: 'JS 守護者剋星',
    description: '打敗 JS 神殿 BOSS',
    icon: '🗡️',
    rarity: 'epic',
    category: 'special',
    condition: { type: 'boss_defeat', value: 1, region: 'js-temple' },
    reward: { coins: 500, xp: 700 },
  },
  {
    id: 'castle-boss',
    name: 'Python 城主剋星',
    description: '打敗 Python 城堡 BOSS',
    icon: '🐍',
    rarity: 'legendary',
    category: 'special',
    condition: { type: 'boss_defeat', value: 1, region: 'python-castle' },
    reward: { coins: 800, xp: 1000 },
  },
  {
    id: 'polyglot',
    name: '多語言者',
    description: '同時使用 JavaScript 和 Python 完成關卡',
    icon: '🌐',
    rarity: 'epic',
    category: 'special',
    condition: { type: 'language_switch', value: 2 },
    reward: { coins: 400, xp: 600 },
  },
];

// 依 ID 索引
export const achievementsById: Record<string, Achievement> = achievements.reduce((acc, a) => {
  acc[a.id] = a;
  return acc;
}, {} as Record<string, Achievement>);

// 依類別分類
export const achievementsByCategory: Record<string, Achievement[]> = {
  progress: achievements.filter(a => a.category === 'progress'),
  skill: achievements.filter(a => a.category === 'skill'),
  collection: achievements.filter(a => a.category === 'collection'),
  special: achievements.filter(a => a.category === 'special'),
};

// 依稀有度分類
export const achievementsByRarity: Record<string, Achievement[]> = {
  common: achievements.filter(a => a.rarity === 'common'),
  rare: achievements.filter(a => a.rarity === 'rare'),
  epic: achievements.filter(a => a.rarity === 'epic'),
  legendary: achievements.filter(a => a.rarity === 'legendary'),
};

export default achievements;
