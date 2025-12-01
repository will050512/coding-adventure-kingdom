/**
 * 遊戲模組入口
 * 匯出所有遊戲相關的組件、類型和工具
 */

// 組件
export { GameCanvas, type GameCanvasHandle, type GameCanvasProps } from './GameCanvas';

// 場景
export { BootScene } from './scenes/BootScene';
export { LevelScene, type GameCommand, type LevelSceneEvents } from './scenes/LevelScene';

// 系統
export { 
  parseCommands, 
  validateCommands, 
  commandsToString,
  predictFinalPosition 
} from './systems/CommandInterpreter';

export { 
  GameController, 
  getGameController, 
  destroyGameController,
  type GameState,
  type GameStateListener 
} from './systems/GameController';

// 配置
export { 
  createGameConfig, 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  TILE_SIZE,
  Direction,
  DIRECTION_VECTORS,
  TileType,
  COLORS 
} from './config/gameConfig';

export { SPRITES, AUDIO, getAssetLoadList } from './config/assetManifest';
