/**
 * GameCanvas 組件
 * 使用 useRef 將 Phaser 遊戲實例掛載到 React 並保持狀態同步
 */

import { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react';
import Phaser from 'phaser';
import { createGameConfig, GAME_WIDTH, GAME_HEIGHT } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { LevelScene, type GameCommand } from './scenes/LevelScene';
import { GameController, type GameState } from './systems/GameController';
import type { MapConfig } from '../types';

// 暴露給父組件的方法介面
export interface GameCanvasHandle {
  executeCommands: (commands: GameCommand[]) => Promise<boolean>;
  executeOutput: (output: string) => Promise<boolean>;
  resetLevel: () => void;
  updateMap: (config: MapConfig) => void;
  getState: () => GameState;
}

// 組件 Props
export interface GameCanvasProps {
  mapConfig?: MapConfig;
  onStateChange?: (state: GameState) => void;
  onGoalReached?: () => void;
  onError?: (message: string) => void;
  className?: string;
}

// Callback refs 類型
interface CallbackRefs {
  onStateChange?: (state: GameState) => void;
  onGoalReached?: () => void;
  onError?: (message: string) => void;
  mapConfig?: MapConfig;
}

/**
 * GameCanvas 組件
 * 封裝 Phaser 遊戲並提供 React 介面
 */
export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(
  ({ mapConfig, onStateChange, onGoalReached, onError, className }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<Phaser.Game | null>(null);
    const controllerRef = useRef<GameController | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    // 使用 ref 來存儲最新的 callback，避免 useEffect 依賴問題
    const callbacksRef = useRef<CallbackRefs>({ onStateChange, onGoalReached, onError, mapConfig });
    
    // 在 effect 中更新 callbacks ref
    useEffect(() => {
      callbacksRef.current = { onStateChange, onGoalReached, onError, mapConfig };
    }, [onStateChange, onGoalReached, onError, mapConfig]);

    // 初始化遊戲（只執行一次）
    useEffect(() => {
      if (!containerRef.current || gameRef.current) return;

      // 創建控制器
      const controller = new GameController();
      controllerRef.current = controller;

      // 創建 Phaser 配置
      const config = createGameConfig(containerRef.current);
      
      // 添加場景
      config.scene = [BootScene, LevelScene];

      // 創建遊戲實例
      const game = new Phaser.Game(config);
      gameRef.current = game;
      controller.setGame(game);

      // 監聯場景準備完成
      game.events.on('ready', () => {
        setIsLoading(false);
        
        // 啟動 Boot 場景
        game.scene.start('BootScene', {
          onLoadComplete: () => {
            setIsReady(true);
            
            // 如果有地圖配置，啟動關卡場景
            const currentMapConfig = callbacksRef.current.mapConfig;
            if (currentMapConfig) {
              game.scene.start('LevelScene', {
                mapConfig: currentMapConfig,
                events: controller.getEventHandlers(),
              });
            }
          },
        });
      });

      // 訂閱狀態變化
      const unsubscribe = controller.subscribe((state) => {
        callbacksRef.current.onStateChange?.(state);
        
        if (state.goalReached) {
          callbacksRef.current.onGoalReached?.();
        }
        
        if (state.errorMessage) {
          callbacksRef.current.onError?.(state.errorMessage);
        }
      });

      // 清理函數
      return () => {
        unsubscribe();
        game.destroy(true);
        gameRef.current = null;
        controllerRef.current = null;
      };
    }, []);

    // 當 mapConfig 變化時更新遊戲
    useEffect(() => {
      if (!isReady || !gameRef.current || !mapConfig) return;

      const game = gameRef.current;
      const controller = controllerRef.current;

      // 確保 LevelScene 正在運行
      if (!game.scene.isActive('LevelScene')) {
        game.scene.start('LevelScene', {
          mapConfig,
          events: controller?.getEventHandlers(),
        });
      } else {
        // 更新現有場景
        controller?.updateMap(mapConfig);
      }
    }, [mapConfig, isReady]);

    // 暴露方法給父組件
    useImperativeHandle(ref, () => ({
      executeCommands: async (commands: GameCommand[]) => {
        if (!controllerRef.current) return false;
        return controllerRef.current.executeCommands(commands);
      },
      executeOutput: async (output: string) => {
        if (!controllerRef.current) return false;
        return controllerRef.current.executeOutput(output);
      },
      resetLevel: () => {
        controllerRef.current?.resetLevel();
      },
      updateMap: (config: MapConfig) => {
        controllerRef.current?.updateMap(config);
      },
      getState: () => {
        return controllerRef.current?.getState() || {
          isPlaying: false,
          isExecuting: false,
          goalReached: false,
          collectedItems: [],
          errorMessage: null,
        };
      },
    }), []);

    return (
      <div 
        className={`relative overflow-hidden rounded-xl ${className || ''}`}
        style={{ 
          width: '100%', 
          aspectRatio: `${GAME_WIDTH}/${GAME_HEIGHT}`,
          maxWidth: GAME_WIDTH,
        }}
      >
        {/* Phaser 容器 */}
        <div 
          ref={containerRef} 
          className="w-full h-full"
          style={{ 
            backgroundColor: '#1a1a2e',
          }}
        />
        
        {/* 載入指示器 */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
            <div className="text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">載入遊戲中...</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

GameCanvas.displayName = 'GameCanvas';

export default GameCanvas;
