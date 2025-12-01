/**
 * 遊戲啟動場景
 * 負責預載入所有遊戲資源
 */

import Phaser from 'phaser';
import { getAssetLoadList } from '../config/assetManifest';

export class BootScene extends Phaser.Scene {
  private loadingText?: Phaser.GameObjects.Text;
  private progressBar?: Phaser.GameObjects.Graphics;
  private onLoadComplete?: () => void;

  constructor() {
    super({ key: 'BootScene' });
  }

  init(data: { onLoadComplete?: () => void }) {
    this.onLoadComplete = data.onLoadComplete;
  }

  preload() {
    // 建立載入進度條
    this.createLoadingUI();

    // 載入素材清單
    const assets = getAssetLoadList();
    
    assets.forEach(asset => {
      switch (asset.type) {
        case 'image':
          this.load.image(asset.key, asset.path);
          break;
        case 'spritesheet':
          if (asset.frameConfig) {
            this.load.spritesheet(asset.key, asset.path, asset.frameConfig);
          }
          break;
        case 'audio':
          this.load.audio(asset.key, asset.path);
          break;
      }
    });

    // 監聽載入進度
    this.load.on('progress', (value: number) => {
      this.updateProgress(value);
    });

    this.load.on('complete', () => {
      this.onLoadingComplete();
    });

    // 如果沒有素材要載入，直接完成
    if (assets.length === 0) {
      this.time.delayedCall(100, () => {
        this.onLoadingComplete();
      });
    }
  }

  private createLoadingUI() {
    const { width, height } = this.cameras.main;
    
    // 載入文字
    this.loadingText = this.add.text(width / 2, height / 2 - 30, '載入中...', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // 進度條背景
    const progressBg = this.add.graphics();
    progressBg.fillStyle(0x333333, 1);
    progressBg.fillRoundedRect(width / 2 - 150, height / 2, 300, 20, 10);

    // 進度條
    this.progressBar = this.add.graphics();
  }

  private updateProgress(value: number) {
    const { width, height } = this.cameras.main;
    
    if (this.progressBar) {
      this.progressBar.clear();
      this.progressBar.fillStyle(0x4ade80, 1);
      this.progressBar.fillRoundedRect(
        width / 2 - 148,
        height / 2 + 2,
        296 * value,
        16,
        8
      );
    }

    if (this.loadingText) {
      this.loadingText.setText(`載入中... ${Math.round(value * 100)}%`);
    }
  }

  private onLoadingComplete() {
    if (this.loadingText) {
      this.loadingText.setText('載入完成！');
    }

    // 短暫延遲後通知完成
    this.time.delayedCall(300, () => {
      if (this.onLoadComplete) {
        this.onLoadComplete();
      }
      // 切換到關卡場景
      this.scene.start('LevelScene');
    });
  }

  create() {
    // BootScene 主要在 preload 中運作
  }
}
