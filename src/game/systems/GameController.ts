/**
 * 遊戲控制器
 * 協調 React 狀態與 Phaser 遊戲之間的通信
 */

import type { GameCommand, LevelSceneEvents } from '../scenes/LevelScene';
import type { LevelScene } from '../scenes/LevelScene';
import type { MapConfig } from '../../types';
import { parseCommands } from './CommandInterpreter';

export interface GameState {
  isPlaying: boolean;
  isExecuting: boolean;
  goalReached: boolean;
  collectedItems: string[];
  errorMessage: string | null;
}

export type GameStateListener = (state: GameState) => void;

/**
 * 遊戲控制器類別
 * 管理遊戲狀態並提供與 React 組件的介面
 */
export class GameController {
  private game: Phaser.Game | null = null;
  private currentState: GameState = {
    isPlaying: false,
    isExecuting: false,
    goalReached: false,
    collectedItems: [],
    errorMessage: null,
  };
  private listeners: Set<GameStateListener> = new Set();
  private mapConfig: MapConfig | null = null;

  constructor() {
    // 綁定方法以保持 this 上下文
    this.handleCommandStart = this.handleCommandStart.bind(this);
    this.handleCommandComplete = this.handleCommandComplete.bind(this);
    this.handleAllCommandsComplete = this.handleAllCommandsComplete.bind(this);
    this.handleCollect = this.handleCollect.bind(this);
    this.handleGoalReached = this.handleGoalReached.bind(this);
    this.handleCollision = this.handleCollision.bind(this);
  }

  /**
   * 設置 Phaser 遊戲實例
   */
  setGame(game: Phaser.Game) {
    this.game = game;
  }

  /**
   * 設置當前地圖配置
   */
  setMapConfig(config: MapConfig) {
    this.mapConfig = config;
  }

  /**
   * 獲取事件處理器（給 LevelScene 使用）
   */
  getEventHandlers(): LevelSceneEvents {
    return {
      onCommandStart: this.handleCommandStart,
      onCommandComplete: this.handleCommandComplete,
      onAllCommandsComplete: this.handleAllCommandsComplete,
      onCollect: this.handleCollect,
      onGoalReached: this.handleGoalReached,
      onCollision: this.handleCollision,
    };
  }

  /**
   * 訂閱狀態變化
   */
  subscribe(listener: GameStateListener): () => void {
    this.listeners.add(listener);
    // 立即發送當前狀態
    listener(this.currentState);
    // 返回取消訂閱函數
    return () => this.listeners.delete(listener);
  }

  /**
   * 更新狀態並通知所有監聽器
   */
  private updateState(partial: Partial<GameState>) {
    this.currentState = { ...this.currentState, ...partial };
    this.listeners.forEach(listener => listener(this.currentState));
  }

  /**
   * 執行程式碼輸出（將文字轉換為指令並執行）
   */
  async executeOutput(output: string): Promise<boolean> {
    if (!this.game) {
      console.error('Game not initialized');
      return false;
    }

    // 解析指令
    const commands = parseCommands(output);
    
    if (commands.length === 0) {
      this.updateState({ errorMessage: '沒有可執行的指令' });
      return false;
    }

    // 執行指令
    return this.executeCommands(commands);
  }

  /**
   * 執行指令佇列
   */
  async executeCommands(commands: GameCommand[]): Promise<boolean> {
    if (!this.game) {
      console.error('Game not initialized');
      return false;
    }

    const levelScene = this.game.scene.getScene('LevelScene') as LevelScene | null;
    if (!levelScene || typeof levelScene.executeCommands !== 'function') {
      console.error('LevelScene not found or invalid');
      return false;
    }

    this.updateState({
      isExecuting: true,
      errorMessage: null,
      goalReached: false,
    });

    try {
      const success = await levelScene.executeCommands(commands);
      return success;
    } catch (error) {
      this.updateState({
        isExecuting: false,
        errorMessage: error instanceof Error ? error.message : '執行錯誤',
      });
      return false;
    }
  }

  /**
   * 重置關卡
   */
  resetLevel() {
    if (!this.game) return;

    const levelScene = this.game.scene.getScene('LevelScene') as LevelScene | null;
    if (levelScene && typeof levelScene.resetLevel === 'function') {
      levelScene.resetLevel();
    }

    this.updateState({
      isPlaying: false,
      isExecuting: false,
      goalReached: false,
      collectedItems: [],
      errorMessage: null,
    });
  }

  /**
   * 更新地圖
   */
  updateMap(config: MapConfig) {
    this.mapConfig = config;
    
    if (!this.game) return;

    const levelScene = this.game.scene.getScene('LevelScene') as LevelScene | null;
    if (levelScene && typeof levelScene.updateMapConfig === 'function') {
      levelScene.updateMapConfig(config);
    }

    this.updateState({
      isPlaying: true,
      goalReached: false,
      collectedItems: [],
      errorMessage: null,
    });
  }

  /**
   * 獲取當前狀態
   */
  getState(): GameState {
    return { ...this.currentState };
  }

  /**
   * 獲取當前地圖配置
   */
  getMapConfig(): MapConfig | null {
    return this.mapConfig;
  }

  // ===== 事件處理器 =====

  private handleCommandStart(command: GameCommand) {
    // 可以用於顯示當前執行的指令
    console.log('Executing command:', command);
  }

  private handleCommandComplete(command: GameCommand) {
    // 單一指令完成
    console.log('Command completed:', command);
  }

  private handleAllCommandsComplete(success: boolean) {
    this.updateState({
      isExecuting: false,
      goalReached: success,
    });
  }

  private handleCollect(item: string) {
    this.updateState({
      collectedItems: [...this.currentState.collectedItems, item],
    });
  }

  private handleGoalReached() {
    this.updateState({
      goalReached: true,
    });
  }

  private handleCollision() {
    this.updateState({
      errorMessage: '撞到障礙物了！',
      isExecuting: false,
    });
  }

  /**
   * 銷毀控制器
   */
  destroy() {
    this.listeners.clear();
    this.game = null;
    this.mapConfig = null;
  }
}

// 創建單例實例（可選）
let controllerInstance: GameController | null = null;

export function getGameController(): GameController {
  if (!controllerInstance) {
    controllerInstance = new GameController();
  }
  return controllerInstance;
}

export function destroyGameController() {
  if (controllerInstance) {
    controllerInstance.destroy();
    controllerInstance = null;
  }
}
