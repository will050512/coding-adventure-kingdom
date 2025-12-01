/**
 * 遊戲素材清單
 * 管理所有 Phaser 遊戲使用的圖片、音效等資源路徑
 * 
 * 素材來源：
 * - Kenney.nl 1-Bit Pack (CC0): https://kenney.nl/assets/1-bit-pack
 * - OpenGameArt: https://opengameart.org/
 */

// 基礎路徑
const ASSET_BASE = '/assets';

// 是否使用外部素材（設為 false 時使用程式生成的圖形）
export const USE_EXTERNAL_ASSETS = false;

// 精靈圖素材
export const SPRITES = {
  // 角色 - 來自 Kenney 1-Bit Pack
  player: {
    sheet: `${ASSET_BASE}/sprites/player.png`,
    idle: `${ASSET_BASE}/sprites/player_idle.png`,
    walk: `${ASSET_BASE}/sprites/player_walk.png`,
  },
  // 地圖元素 - Tileset
  tileset: {
    forest: `${ASSET_BASE}/tiles/forest_tileset.png`,
    temple: `${ASSET_BASE}/tiles/temple_tileset.png`,
    castle: `${ASSET_BASE}/tiles/castle_tileset.png`,
    monochrome: `${ASSET_BASE}/tiles/monochrome_transparent.png`, // Kenney 1-Bit Pack
  },
  // 物件
  objects: {
    gem: `${ASSET_BASE}/sprites/gem.png`,
    coin: `${ASSET_BASE}/sprites/coin.png`,
    star: `${ASSET_BASE}/sprites/star.png`,
    chest: `${ASSET_BASE}/sprites/chest.png`,
    flag: `${ASSET_BASE}/sprites/flag.png`,
    tree: `${ASSET_BASE}/sprites/tree.png`,
    rock: `${ASSET_BASE}/sprites/rock.png`,
    key: `${ASSET_BASE}/sprites/key.png`,
    heart: `${ASSET_BASE}/sprites/heart.png`,
  },
  // UI 元素
  ui: {
    arrow: `${ASSET_BASE}/ui/arrow.png`,
    button: `${ASSET_BASE}/ui/button.png`,
    panel: `${ASSET_BASE}/ui/panel.png`,
    icons: `${ASSET_BASE}/ui/icons.png`,
  },
  // 吉祥物愛米
  mascot: {
    sheet: `${ASSET_BASE}/sprites/ami.png`,
    happy: `${ASSET_BASE}/sprites/ami_happy.png`,
    thinking: `${ASSET_BASE}/sprites/ami_thinking.png`,
    surprised: `${ASSET_BASE}/sprites/ami_surprised.png`,
    encouraging: `${ASSET_BASE}/sprites/ami_encouraging.png`,
    celebrating: `${ASSET_BASE}/sprites/ami_celebrating.png`,
  },
};

// 音效素材 - 來自 OpenGameArt
export const AUDIO = {
  bgm: {
    forest: `${ASSET_BASE}/audio/bgm/forest.ogg`,
    temple: `${ASSET_BASE}/audio/bgm/temple.ogg`,
    castle: `${ASSET_BASE}/audio/bgm/castle.ogg`,
    menu: `${ASSET_BASE}/audio/bgm/menu.ogg`,
    victory: `${ASSET_BASE}/audio/bgm/victory.ogg`,
  },
  sfx: {
    move: `${ASSET_BASE}/audio/sfx/move.ogg`,
    turn: `${ASSET_BASE}/audio/sfx/turn.ogg`,
    collect: `${ASSET_BASE}/audio/sfx/collect.ogg`,
    success: `${ASSET_BASE}/audio/sfx/success.ogg`,
    error: `${ASSET_BASE}/audio/sfx/error.ogg`,
    levelUp: `${ASSET_BASE}/audio/sfx/level_up.ogg`,
    click: `${ASSET_BASE}/audio/sfx/click.ogg`,
    coin: `${ASSET_BASE}/audio/sfx/coin.ogg`,
    unlock: `${ASSET_BASE}/audio/sfx/unlock.ogg`,
  },
  ui: {
    hover: `${ASSET_BASE}/audio/ui/hover.ogg`,
    select: `${ASSET_BASE}/audio/ui/select.ogg`,
    back: `${ASSET_BASE}/audio/ui/back.ogg`,
  },
};

// 載入素材的輔助函式（給 BootScene 使用）
export interface AssetLoadConfig {
  key: string;
  path: string;
  type: 'image' | 'spritesheet' | 'audio';
  frameConfig?: Phaser.Types.Loader.FileTypes.ImageFrameConfig;
}

// Kenney 1-Bit Pack Tileset 配置
// 整個 tileset 是 16x16 像素的 tile
export const TILESET_CONFIG = {
  tileWidth: 16,
  tileHeight: 16,
  // Tile 索引對應（基於 Kenney 1-Bit Pack 的排列）
  indices: {
    // 地形
    grass: 0,
    dirt: 1,
    stone: 2,
    water: 3,
    wall: 4,
    floor: 5,
    // 角色
    playerRight: 100,
    playerUp: 101,
    playerDown: 102,
    playerLeft: 103,
    // 物件
    gem: 200,
    coin: 201,
    star: 202,
    key: 203,
    chest: 204,
    flag: 205,
    // 障礙物
    tree: 300,
    rock: 301,
    bush: 302,
  },
};

// 生成所有需要載入的素材列表
export const getAssetLoadList = (): AssetLoadConfig[] => {
  // 如果使用外部素材
  if (USE_EXTERNAL_ASSETS) {
    return [
      // Tileset
      { 
        key: 'tileset', 
        path: SPRITES.tileset.monochrome, 
        type: 'spritesheet',
        frameConfig: {
          frameWidth: TILESET_CONFIG.tileWidth,
          frameHeight: TILESET_CONFIG.tileHeight,
        },
      },
      // 玩家
      { 
        key: 'player', 
        path: SPRITES.player.sheet, 
        type: 'spritesheet',
        frameConfig: {
          frameWidth: 16,
          frameHeight: 16,
        },
      },
      // 吉祥物
      { 
        key: 'mascot', 
        path: SPRITES.mascot.sheet, 
        type: 'spritesheet',
        frameConfig: {
          frameWidth: 32,
          frameHeight: 32,
        },
      },
    ];
  }
  
  // 使用程式生成的圖形，不需要載入外部素材
  return [];
};

// 檢查素材是否已存在
export const checkAssetExists = async (path: string): Promise<boolean> => {
  try {
    const response = await fetch(path, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
};

// 顏色調色板（用於程式生成圖形時的配色）- 增強版像素風格
export const COLOR_PALETTE = {
  // 森林主題 - 清新自然綠
  forest: {
    grass: 0x4ade80,
    grassDark: 0x22c55e,
    path: 0xd4a574,
    pathDark: 0xb8956a,
    tree: 0x166534,
    water: 0x38bdf8,
    flower: 0xf472b6,
  },
  // 神殿主題 - 神秘金黃
  temple: {
    stone: 0x94a3b8,
    stoneDark: 0x64748b,
    gold: 0xfbbf24,
    goldBright: 0xfcd34d,
    floor: 0x78716c,
    pillar: 0xe2e8f0,
    glow: 0xfef08a,
  },
  // 城堡主題 - 魔幻紫羅蘭
  castle: {
    brick: 0x7c3aed,
    brickDark: 0x5b21b6,
    banner: 0xec4899,
    floor: 0x4c1d95,
    floorLight: 0x6d28d9,
    torch: 0xfb923c,
    magic: 0xa78bfa,
  },
  // 通用角色顏色
  player: {
    body: 0x3b82f6,
    bodyGlow: 0x60a5fa,
    outline: 0x1d4ed8,
    eyes: 0xffffff,
  },
  // 收集物顏色
  collectibles: {
    gem: 0xec4899,
    gemGlow: 0xf472b6,
    coin: 0xfbbf24,
    coinGlow: 0xfcd34d,
    star: 0xfef08a,
    starGlow: 0xfef9c3,
  },
  // 特效顏色
  effects: {
    success: 0x4ade80,
    error: 0xef4444,
    highlight: 0x818cf8,
    trail: 0x22d3ee,
  },
};

// 區域主題映射
export const REGION_THEMES = {
  'logic-forest': COLOR_PALETTE.forest,
  'js-temple': COLOR_PALETTE.temple,
  'python-castle': COLOR_PALETTE.castle,
  // 舊格式相容
  'forest': COLOR_PALETTE.forest,
  'temple': COLOR_PALETTE.temple,
  'castle': COLOR_PALETTE.castle,
} as const;

export type RegionTheme = keyof typeof REGION_THEMES;
