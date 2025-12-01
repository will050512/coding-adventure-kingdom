/**
 * Phaser 遊戲配置
 * 使用 Canvas 2D 渲染器，關閉物理引擎以保持輕量
 */

import Phaser from 'phaser';

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 400;
export const TILE_SIZE = 64;

export const createGameConfig = (parent: HTMLElement): Phaser.Types.Core.GameConfig => ({
  type: Phaser.CANVAS,
  parent,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#1a1a2e',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // 關閉物理引擎以保持輕量
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  // 場景將在 GameCanvas 中動態加入
  scene: [],
});

// 遊戲方向常數
export const Direction = {
  UP: 0,
  RIGHT: 1,
  DOWN: 2,
  LEFT: 3,
} as const;

export type DirectionValue = typeof Direction[keyof typeof Direction];

// 方向對應的移動向量
export const DIRECTION_VECTORS: Record<DirectionValue, { x: number; y: number }> = {
  [Direction.UP]: { x: 0, y: -1 },
  [Direction.RIGHT]: { x: 1, y: 0 },
  [Direction.DOWN]: { x: 0, y: 1 },
  [Direction.LEFT]: { x: -1, y: 0 },
};

// 重新匯出 TileType 從 types（保持一致性）
export { TileType } from '../../types';

// 顏色配置 - 增強版像素風格調色板
export const COLORS = {
  // 基礎地圖
  floor: 0x4ade80,        // 草地亮綠
  floorAlt: 0x22c55e,     // 草地深綠
  wall: 0x78716c,         // 石頭牆
  start: 0x60a5fa,        // 藍色起點
  goal: 0xfbbf24,         // 金色終點
  collectible: 0xf472b6,  // 粉紅寶物
  obstacle: 0x6b7280,     // 灰色障礙
  grid: 0x166534,         // 網格線
  player: 0x3b82f6,       // 玩家藍
  path: 0x22d3ee,         // 路徑青
  
  // 區域主題色
  forest: {
    primary: 0x4ade80,
    secondary: 0x22c55e,
    accent: 0x166534,
  },
  temple: {
    primary: 0xfbbf24,
    secondary: 0xd97706,
    accent: 0x92400e,
  },
  castle: {
    primary: 0xa78bfa,
    secondary: 0x7c3aed,
    accent: 0x5b21b6,
  },
  
  // 特效色
  success: 0x4ade80,
  error: 0xef4444,
  highlight: 0x818cf8,
  particle: 0xfef08a,
};
