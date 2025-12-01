/**
 * 商店系統 - 裝備與道具定義
 */

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'hat' | 'outfit' | 'accessory' | 'weapon' | 'mount' | 'consumable';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  price: number;
  stats?: {
    xpBonus?: number;      // XP 加成百分比
    coinBonus?: number;    // 金幣加成百分比
    hintDiscount?: number; // 提示折扣百分比
  };
  requirement?: {
    level?: number;
    achievement?: string;
    region?: string;
  };
}

export const shopItems: ShopItem[] = [
  // ===== 帽子 (Hat) =====
  {
    id: 'basic-cap',
    name: '初心者帽',
    description: '每位冒險者的起點',
    icon: '🧢',
    category: 'hat',
    rarity: 'common',
    price: 100,
  },
  {
    id: 'wizard-hat',
    name: '魔法師帽',
    description: '蘊含魔力的帽子，XP +5%',
    icon: '🎩',
    category: 'hat',
    rarity: 'rare',
    price: 500,
    stats: { xpBonus: 5 },
  },
  {
    id: 'crown',
    name: '程式王冠',
    description: '王者的象徵，XP +15%',
    icon: '👑',
    category: 'hat',
    rarity: 'legendary',
    price: 2000,
    stats: { xpBonus: 15 },
    requirement: { level: 20 },
  },
  {
    id: 'santa-hat',
    name: '聖誕帽',
    description: '節日限定款式',
    icon: '🎅',
    category: 'hat',
    rarity: 'epic',
    price: 800,
    stats: { coinBonus: 10 },
  },

  // ===== 服裝 (Outfit) =====
  {
    id: 'basic-robe',
    name: '學徒袍',
    description: '簡單實用的服裝',
    icon: '👕',
    category: 'outfit',
    rarity: 'common',
    price: 150,
  },
  {
    id: 'forest-cloak',
    name: '森林斗篷',
    description: '森林探險家的標誌，XP +3%',
    icon: '🧥',
    category: 'outfit',
    rarity: 'rare',
    price: 600,
    stats: { xpBonus: 3 },
    requirement: { region: 'logic-forest' },
  },
  {
    id: 'knight-armor',
    name: '騎士盔甲',
    description: '華麗的騎士裝備，金幣 +10%',
    icon: '🦺',
    category: 'outfit',
    rarity: 'epic',
    price: 1200,
    stats: { coinBonus: 10 },
    requirement: { level: 15 },
  },
  {
    id: 'legendary-robe',
    name: '傳說法袍',
    description: '傳說中的法袍，XP +20%, 金幣 +15%',
    icon: '👘',
    category: 'outfit',
    rarity: 'legendary',
    price: 3000,
    stats: { xpBonus: 20, coinBonus: 15 },
    requirement: { level: 25, achievement: 'master' },
  },

  // ===== 配件 (Accessory) =====
  {
    id: 'lucky-charm',
    name: '幸運符',
    description: '帶來好運的小飾品，金幣 +5%',
    icon: '🍀',
    category: 'accessory',
    rarity: 'common',
    price: 200,
    stats: { coinBonus: 5 },
  },
  {
    id: 'wisdom-glasses',
    name: '智慧眼鏡',
    description: '增強理解力，提示折扣 20%',
    icon: '👓',
    category: 'accessory',
    rarity: 'rare',
    price: 450,
    stats: { hintDiscount: 20 },
  },
  {
    id: 'dragon-pendant',
    name: '龍之墜飾',
    description: '蘊含龍之力量，XP +10%',
    icon: '🐉',
    category: 'accessory',
    rarity: 'epic',
    price: 1500,
    stats: { xpBonus: 10 },
    requirement: { level: 20 },
  },
  {
    id: 'infinity-ring',
    name: '無限戒指',
    description: '傳說寶物，全屬性 +10%',
    icon: '💍',
    category: 'accessory',
    rarity: 'legendary',
    price: 5000,
    stats: { xpBonus: 10, coinBonus: 10, hintDiscount: 50 },
    requirement: { achievement: 'master' },
  },

  // ===== 武器 (Weapon) =====
  {
    id: 'wooden-wand',
    name: '木製魔杖',
    description: '初學者的魔杖',
    icon: '🪄',
    category: 'weapon',
    rarity: 'common',
    price: 100,
  },
  {
    id: 'crystal-staff',
    name: '水晶法杖',
    description: '閃耀的法杖，XP +8%',
    icon: '🔮',
    category: 'weapon',
    rarity: 'rare',
    price: 800,
    stats: { xpBonus: 8 },
  },
  {
    id: 'fire-sword',
    name: '火焰劍',
    description: '燃燒之劍，金幣 +12%',
    icon: '🗡️',
    category: 'weapon',
    rarity: 'epic',
    price: 1800,
    stats: { coinBonus: 12 },
    requirement: { achievement: 'temple-boss' },
  },
  {
    id: 'legendary-staff',
    name: '傳說法杖',
    description: '最強的魔法武器，XP +25%',
    icon: '⚔️',
    category: 'weapon',
    rarity: 'legendary',
    price: 0, // 成就獎勵
    stats: { xpBonus: 25 },
    requirement: { achievement: 'master' },
  },

  // ===== 坐騎 (Mount) =====
  {
    id: 'pony',
    name: '小馬駒',
    description: '可愛的小馬',
    icon: '🐴',
    category: 'mount',
    rarity: 'common',
    price: 300,
  },
  {
    id: 'wolf',
    name: '森林狼',
    description: '來自邏輯森林的夥伴',
    icon: '🐺',
    category: 'mount',
    rarity: 'rare',
    price: 1000,
    requirement: { achievement: 'forest-boss' },
  },
  {
    id: 'phoenix',
    name: '鳳凰',
    description: '傳說中的火鳥，XP +15%',
    icon: '🦅',
    category: 'mount',
    rarity: 'epic',
    price: 2500,
    stats: { xpBonus: 15 },
    requirement: { level: 20 },
  },
  {
    id: 'golden-dragon',
    name: '黃金龍',
    description: '最稀有的坐騎，全屬性 +20%',
    icon: '🐲',
    category: 'mount',
    rarity: 'legendary',
    price: 0, // 成就獎勵
    stats: { xpBonus: 20, coinBonus: 20 },
    requirement: { achievement: 'millionaire' },
  },

  // ===== 消耗品 (Consumable) =====
  {
    id: 'hint-scroll',
    name: '提示卷軸',
    description: '免費使用一次提示',
    icon: '📜',
    category: 'consumable',
    rarity: 'common',
    price: 50,
  },
  {
    id: 'xp-potion',
    name: '經驗藥水',
    description: '下一關 XP 雙倍',
    icon: '🧪',
    category: 'consumable',
    rarity: 'rare',
    price: 200,
  },
  {
    id: 'lucky-coin',
    name: '幸運金幣',
    description: '下一關金幣雙倍',
    icon: '🪙',
    category: 'consumable',
    rarity: 'rare',
    price: 150,
  },
  {
    id: 'star-dust',
    name: '星塵',
    description: '下一關必得 3 星',
    icon: '✨',
    category: 'consumable',
    rarity: 'epic',
    price: 500,
  },
];

// 依 ID 索引
export const shopItemsById: Record<string, ShopItem> = shopItems.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<string, ShopItem>);

// 依類別分類
export const shopItemsByCategory: Record<string, ShopItem[]> = {
  hat: shopItems.filter(item => item.category === 'hat'),
  outfit: shopItems.filter(item => item.category === 'outfit'),
  accessory: shopItems.filter(item => item.category === 'accessory'),
  weapon: shopItems.filter(item => item.category === 'weapon'),
  mount: shopItems.filter(item => item.category === 'mount'),
  consumable: shopItems.filter(item => item.category === 'consumable'),
};

// 取得可購買的商品（檢查條件）
export function getAvailableItems(playerLevel: number, unlockedAchievements: string[], completedRegions: string[]): ShopItem[] {
  return shopItems.filter(item => {
    if (!item.requirement) return true;
    
    const { level, achievement, region } = item.requirement;
    
    if (level && playerLevel < level) return false;
    if (achievement && !unlockedAchievements.includes(achievement)) return false;
    if (region && !completedRegions.includes(region)) return false;
    
    return true;
  });
}

export default shopItems;
