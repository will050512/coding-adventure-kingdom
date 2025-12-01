/**
 * 關卡主場景
 * 渲染網格地圖、玩家角色，並處理遊戲指令執行
 * 增強版：像素風格視覺效果、粒子特效、動畫系統
 */

import Phaser from 'phaser';
import { TILE_SIZE, Direction, DIRECTION_VECTORS, COLORS, type DirectionValue } from '../config/gameConfig';
import { COLOR_PALETTE, REGION_THEMES, type RegionTheme } from '../config/assetManifest';
import { TileType, type MapConfig } from '../../types';

// 遊戲指令類型
export type GameCommand = 
  | { type: 'moveForward'; steps: number }
  | { type: 'turnLeft' }
  | { type: 'turnRight' }
  | { type: 'collect' }
  | { type: 'attack' };

// 場景事件類型
export interface LevelSceneEvents {
  onCommandStart?: (command: GameCommand) => void;
  onCommandComplete?: (command: GameCommand) => void;
  onAllCommandsComplete?: (success: boolean) => void;
  onCollect?: (item: string) => void;
  onGoalReached?: () => void;
  onCollision?: () => void;
}

// 粒子配置
interface ParticleConfig {
  x: number;
  y: number;
  color: number;
  count: number;
  speed?: number;
  lifespan?: number;
}

export class LevelScene extends Phaser.Scene {
  // 地圖配置
  private mapConfig?: MapConfig;
  private mapTiles: Phaser.GameObjects.Rectangle[][] = [];
  private regionTheme: typeof COLOR_PALETTE.forest | typeof COLOR_PALETTE.temple | typeof COLOR_PALETTE.castle = COLOR_PALETTE.forest;
  private currentRegion: 'forest' | 'temple' | 'castle' = 'forest';
  
  // 玩家狀態
  private player?: Phaser.GameObjects.Container;
  private playerGridX: number = 0;
  private playerGridY: number = 0;
  private playerDirection: DirectionValue = Direction.RIGHT;
  private playerBody?: Phaser.GameObjects.Arc;
  private playerEyes?: Phaser.GameObjects.Container;
  
  // 遊戲物件
  private goalSprite?: Phaser.GameObjects.Container;
  private collectibles: Map<string, Phaser.GameObjects.Container> = new Map();
  private collectedItems: string[] = [];
  
  // 指令執行
  private commandQueue: GameCommand[] = [];
  private isExecuting: boolean = false;
  private eventHandlers: LevelSceneEvents = {};
  
  // UI 元素
  private directionIndicator?: Phaser.GameObjects.Triangle;
  private pathTrail: Phaser.GameObjects.Arc[] = [];
  
  // 粒子系統
  private particles: Phaser.GameObjects.Arc[] = [];
  
  // 裝飾元素
  private decorations: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: 'LevelScene' });
  }

  init(data: { mapConfig?: MapConfig; events?: LevelSceneEvents; region?: string }) {
    this.mapConfig = data.mapConfig;
    this.eventHandlers = data.events || {};
    this.commandQueue = [];
    this.isExecuting = false;
    this.collectedItems = [];
    
    // 設置區域主題
    const regionKey = (data.region || 'logic-forest') as RegionTheme;
    this.regionTheme = REGION_THEMES[regionKey] || COLOR_PALETTE.forest;
    
    // 識別當前區域類型
    if (regionKey.includes('temple') || regionKey === 'js-temple') {
      this.currentRegion = 'temple';
    } else if (regionKey.includes('castle') || regionKey === 'python-castle') {
      this.currentRegion = 'castle';
    } else {
      this.currentRegion = 'forest';
    }
  }

  create() {
    // 清理舊的遊戲物件
    this.clearScene();
    
    // 如果有地圖配置，渲染地圖
    if (this.mapConfig) {
      this.createBackground();
      this.createMap();
      this.createDecorations();
      this.createPlayer();
      this.createGoal();
      this.createCollectibles();
    } else {
      // 顯示預設等待畫面
      this.createWaitingScreen();
    }
  }

  private clearScene() {
    this.mapTiles = [];
    this.collectibles.clear();
    this.pathTrail = [];
    this.particles = [];
    this.decorations = [];
  }

  private createBackground() {
    const { width, height } = this.cameras.main;
    
    // 漸層背景
    const bg = this.add.graphics();
    bg.fillGradientStyle(
      0x0f172a, 0x0f172a,
      0x1e1b4b, 0x1e1b4b,
      1
    );
    bg.fillRect(0, 0, width, height);
    
    // 添加星星背景裝飾
    for (let i = 0; i < 20; i++) {
      const starX = Phaser.Math.Between(10, width - 10);
      const starY = Phaser.Math.Between(10, height - 10);
      const starSize = Phaser.Math.Between(1, 3);
      const star = this.add.circle(starX, starY, starSize, 0xffffff, 0.3);
      
      // 閃爍動畫
      this.tweens.add({
        targets: star,
        alpha: { from: 0.1, to: 0.5 },
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: Phaser.Math.Between(0, 2000),
      });
    }
  }

  private createWaitingScreen() {
    const { width, height } = this.cameras.main;
    
    // 背景
    this.createBackground();
    
    // 提示圖示容器
    const iconContainer = this.add.container(width / 2, height / 2 - 30);
    
    // 遊戲控制器圖示 (用圓形和矩形組合)
    const controller = this.add.graphics();
    controller.fillStyle(0x6366f1, 1);
    controller.fillRoundedRect(-30, -15, 60, 30, 8);
    controller.fillStyle(0x818cf8, 1);
    controller.fillCircle(-15, 0, 6);
    controller.fillCircle(15, 0, 6);
    
    iconContainer.add(controller);
    
    // 浮動動畫
    this.tweens.add({
      targets: iconContainer,
      y: height / 2 - 40,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    
    // 提示文字
    this.add.text(width / 2, height / 2 + 30, '準備開始冒險！', {
      fontFamily: 'Arial, "Noto Sans TC", sans-serif',
      fontSize: '18px',
      color: '#e2e8f0',
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2 + 55, '編寫程式碼並點擊執行', {
      fontFamily: 'Arial, "Noto Sans TC", sans-serif',
      fontSize: '14px',
      color: '#94a3b8',
    }).setOrigin(0.5);
  }

  private createMap() {
    if (!this.mapConfig) return;
    
    const { gridWidth, gridHeight, tiles } = this.mapConfig;
    const { width, height } = this.cameras.main;
    
    // 計算地圖偏移量以置中
    const mapWidth = gridWidth * TILE_SIZE;
    const mapHeight = gridHeight * TILE_SIZE;
    const offsetX = (width - mapWidth) / 2;
    const offsetY = (height - mapHeight) / 2;

    // 繪製地圖外框陰影
    const shadowBg = this.add.rectangle(
      width / 2 + 4,
      height / 2 + 4,
      mapWidth + 8,
      mapHeight + 8,
      0x000000,
      0.3
    );
    shadowBg.setStrokeStyle(0);

    // 繪製地圖底框
    const mapBg = this.add.rectangle(
      width / 2,
      height / 2,
      mapWidth + 8,
      mapHeight + 8,
      0x1e293b,
      1
    );
    mapBg.setStrokeStyle(3, 0x334155);

    // 繪製地圖磚塊
    for (let y = 0; y < gridHeight; y++) {
      this.mapTiles[y] = [];
      for (let x = 0; x < gridWidth; x++) {
        const tile = tiles.find(t => t.x === x && t.y === y);
        const tileType = tile?.type || TileType.FLOOR;
        
        const tileX = offsetX + x * TILE_SIZE + TILE_SIZE / 2;
        const tileY = offsetY + y * TILE_SIZE + TILE_SIZE / 2;
        
        // 根據磚塊類型和區域主題選擇顏色
        let color = this.getTileColor(tileType, x, y);
        let alpha = 1;
        
        if (tileType === TileType.START || tileType === TileType.GOAL) {
          alpha = 0.4;
        }
        
        // 主要磚塊
        const rect = this.add.rectangle(
          tileX, 
          tileY, 
          TILE_SIZE - 2, 
          TILE_SIZE - 2, 
          color, 
          alpha
        );
        
        // 添加像素風格邊框
        if (tileType !== TileType.WALL && tileType !== TileType.OBSTACLE) {
          rect.setStrokeStyle(1, this.adjustBrightness(color, -30), 0.5);
        } else {
          rect.setStrokeStyle(2, this.adjustBrightness(color, -50), 0.8);
        }
        
        this.mapTiles[y][x] = rect;
        
        // 為特殊磚塊添加裝飾
        this.addTileDecoration(tileX, tileY, tileType);
      }
    }
  }

  private getTileColor(tileType: typeof TileType[keyof typeof TileType], x: number, y: number): number {
    switch (tileType) {
      case TileType.WALL:
      case TileType.OBSTACLE:
        if (this.currentRegion === 'temple') {
          return (this.regionTheme as typeof COLOR_PALETTE.temple).stoneDark;
        } else if (this.currentRegion === 'castle') {
          return (this.regionTheme as typeof COLOR_PALETTE.castle).brickDark;
        }
        return COLORS.obstacle;
      case TileType.START:
        return COLORS.start;
      case TileType.GOAL:
        return COLORS.goal;
      case TileType.FLOOR:
      default:
        // 棋盤格效果，使用區域主題色
        let primary: number;
        let secondary: number;
        
        if (this.currentRegion === 'forest') {
          const forestTheme = this.regionTheme as typeof COLOR_PALETTE.forest;
          primary = forestTheme.grass;
          secondary = forestTheme.grassDark;
        } else if (this.currentRegion === 'temple') {
          const templeTheme = this.regionTheme as typeof COLOR_PALETTE.temple;
          primary = templeTheme.gold;
          secondary = templeTheme.floor;
        } else {
          const castleTheme = this.regionTheme as typeof COLOR_PALETTE.castle;
          primary = castleTheme.magic;
          secondary = castleTheme.floor;
        }
        
        return (x + y) % 2 === 0 ? primary : secondary;
    }
  }

  private addTileDecoration(x: number, y: number, tileType: typeof TileType[keyof typeof TileType]) {
    // 為地板磚塊隨機添加小裝飾
    if (tileType === TileType.FLOOR && Math.random() > 0.85) {
      const decorSize = Phaser.Math.Between(2, 4);
      const offsetX = Phaser.Math.Between(-10, 10);
      const offsetY = Phaser.Math.Between(-10, 10);
      
      const decor = this.add.circle(
        x + offsetX,
        y + offsetY,
        decorSize,
        0xffffff,
        0.1
      );
      this.decorations.push(decor);
    }
  }

  private createDecorations() {
    // 區域特定裝飾將在這裡添加
    // 目前使用簡單的裝飾系統
  }

  private createPlayer() {
    if (!this.mapConfig) return;
    
    const { start, gridWidth, gridHeight } = this.mapConfig;
    const { width, height } = this.cameras.main;
    
    const mapWidth = gridWidth * TILE_SIZE;
    const mapHeight = gridHeight * TILE_SIZE;
    const offsetX = (width - mapWidth) / 2;
    const offsetY = (height - mapHeight) / 2;
    
    this.playerGridX = start.x;
    this.playerGridY = start.y;
    this.playerDirection = (start.direction ?? Direction.RIGHT) as DirectionValue;
    
    const playerX = offsetX + start.x * TILE_SIZE + TILE_SIZE / 2;
    const playerY = offsetY + start.y * TILE_SIZE + TILE_SIZE / 2;
    
    // 建立玩家容器
    this.player = this.add.container(playerX, playerY);
    
    // 玩家陰影
    const shadow = this.add.ellipse(2, 4, TILE_SIZE / 2, TILE_SIZE / 4, 0x000000, 0.3);
    
    // 玩家身體（帶光暈效果）
    const bodyGlow = this.add.circle(0, 0, TILE_SIZE / 2.5, COLOR_PALETTE.player.bodyGlow, 0.3);
    this.playerBody = this.add.circle(0, 0, TILE_SIZE / 3, COLOR_PALETTE.player.body);
    this.playerBody.setStrokeStyle(3, COLOR_PALETTE.player.outline);
    
    // 玩家眼睛容器
    this.playerEyes = this.add.container(0, -2);
    const leftEye = this.add.circle(-5, 0, 3, 0xffffff);
    const rightEye = this.add.circle(5, 0, 3, 0xffffff);
    const leftPupil = this.add.circle(-4, 0, 1.5, 0x1e293b);
    const rightPupil = this.add.circle(6, 0, 1.5, 0x1e293b);
    this.playerEyes.add([leftEye, rightEye, leftPupil, rightPupil]);
    
    // 方向指示器（改進版箭頭）
    this.directionIndicator = this.add.triangle(
      TILE_SIZE / 3,
      0,
      0, -6,
      0, 6,
      10, 0,
      0xffffff
    );
    this.directionIndicator.setAlpha(0.9);
    
    this.player.add([shadow, bodyGlow, this.playerBody, this.playerEyes, this.directionIndicator]);
    this.updatePlayerRotation();
    
    // 玩家呼吸動畫
    this.tweens.add({
      targets: [this.playerBody, bodyGlow],
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    
    // 光暈脈動
    this.tweens.add({
      targets: bodyGlow,
      alpha: { from: 0.2, to: 0.5 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createGoal() {
    if (!this.mapConfig) return;
    
    const { goal, gridWidth, gridHeight } = this.mapConfig;
    const { width, height } = this.cameras.main;
    
    const mapWidth = gridWidth * TILE_SIZE;
    const mapHeight = gridHeight * TILE_SIZE;
    const offsetX = (width - mapWidth) / 2;
    const offsetY = (height - mapHeight) / 2;
    
    const goalX = offsetX + goal.x * TILE_SIZE + TILE_SIZE / 2;
    const goalY = offsetY + goal.y * TILE_SIZE + TILE_SIZE / 2;
    
    // 終點容器
    this.goalSprite = this.add.container(goalX, goalY);
    
    // 外層光環
    const outerGlow = this.add.circle(0, 0, TILE_SIZE / 2, COLORS.goal, 0.2);
    
    // 星星形狀（用多個三角形模擬）
    const star = this.add.star(0, 0, 5, TILE_SIZE / 5, TILE_SIZE / 3, COLORS.goal);
    star.setStrokeStyle(2, 0xffffff);
    
    // 內部高光
    const innerGlow = this.add.circle(0, -2, TILE_SIZE / 8, 0xffffff, 0.5);
    
    this.goalSprite.add([outerGlow, star, innerGlow]);
    
    // 旋轉動畫
    this.tweens.add({
      targets: star,
      angle: 360,
      duration: 4000,
      repeat: -1,
      ease: 'Linear',
    });
    
    // 縮放脈動
    this.tweens.add({
      targets: this.goalSprite,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    
    // 光環擴散動畫
    this.tweens.add({
      targets: outerGlow,
      alpha: { from: 0.3, to: 0.1 },
      scaleX: { from: 1, to: 1.5 },
      scaleY: { from: 1, to: 1.5 },
      duration: 1500,
      repeat: -1,
      ease: 'Sine.easeOut',
    });
  }

  private createCollectibles() {
    if (!this.mapConfig?.collectibles) return;
    
    const { gridWidth, gridHeight, collectibles } = this.mapConfig;
    const { width, height } = this.cameras.main;
    
    const mapWidth = gridWidth * TILE_SIZE;
    const mapHeight = gridHeight * TILE_SIZE;
    const offsetX = (width - mapWidth) / 2;
    const offsetY = (height - mapHeight) / 2;
    
    collectibles.forEach((item, index) => {
      const itemX = offsetX + item.x * TILE_SIZE + TILE_SIZE / 2;
      const itemY = offsetY + item.y * TILE_SIZE + TILE_SIZE / 2;
      
      // 收集物容器
      const container = this.add.container(itemX, itemY);
      
      // 光暈
      const glow = this.add.circle(0, 0, TILE_SIZE / 3, COLOR_PALETTE.collectibles.gemGlow, 0.3);
      
      // 寶石主體（菱形）
      const gem = this.add.polygon(0, 0, [
        0, -TILE_SIZE / 4,
        TILE_SIZE / 5, 0,
        0, TILE_SIZE / 4,
        -TILE_SIZE / 5, 0,
      ], COLOR_PALETTE.collectibles.gem);
      gem.setStrokeStyle(2, 0xffffff);
      
      // 高光
      const highlight = this.add.circle(-3, -5, 3, 0xffffff, 0.6);
      
      container.add([glow, gem, highlight]);
      
      // 浮動動畫
      this.tweens.add({
        targets: container,
        y: itemY - 6,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: index * 150,
      });
      
      // 光暈脈動
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.2, to: 0.5 },
        scaleX: { from: 0.9, to: 1.2 },
        scaleY: { from: 0.9, to: 1.2 },
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: index * 100,
      });
      
      this.collectibles.set(`${item.x},${item.y}`, container);
    });
  }

  private updatePlayerRotation() {
    if (!this.player || !this.playerEyes) return;
    
    const rotations: Record<DirectionValue, number> = {
      [Direction.UP]: -90,
      [Direction.RIGHT]: 0,
      [Direction.DOWN]: 90,
      [Direction.LEFT]: 180,
    };
    
    this.player.setAngle(rotations[this.playerDirection]);
  }

  // 粒子特效系統
  private emitParticles(config: ParticleConfig) {
    const { x, y, color, count, speed = 100, lifespan = 500 } = config;
    
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const particle = this.add.circle(x, y, Phaser.Math.Between(2, 5), color);
      particle.setAlpha(1);
      
      this.particles.push(particle);
      
      const targetX = x + Math.cos(angle) * speed;
      const targetY = y + Math.sin(angle) * speed;
      
      this.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        alpha: 0,
        scale: { from: 1, to: 0.2 },
        duration: lifespan,
        ease: 'Power2',
        onComplete: () => {
          particle.destroy();
          const idx = this.particles.indexOf(particle);
          if (idx > -1) this.particles.splice(idx, 1);
        },
      });
    }
  }

  // 成功特效
  private playSuccessEffect() {
    if (!this.player) return;
    
    const { x, y } = this.player;
    
    // 爆發粒子
    this.emitParticles({
      x, y,
      color: COLOR_PALETTE.collectibles.star,
      count: 12,
      speed: 80,
      lifespan: 800,
    });
    
    // 額外星星粒子
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 100, () => {
        this.emitParticles({
          x: x + Phaser.Math.Between(-20, 20),
          y: y + Phaser.Math.Between(-20, 20),
          color: COLORS.success,
          count: 6,
          speed: 50,
          lifespan: 600,
        });
      });
    }
  }

  // 碰撞特效
  private playCollisionEffect() {
    if (!this.player) return;
    
    // 畫面震動
    this.cameras.main.shake(200, 0.01);
    
    // 紅色閃爍
    const { x, y } = this.player;
    this.emitParticles({
      x, y,
      color: COLORS.error,
      count: 8,
      speed: 40,
      lifespan: 300,
    });
  }

  // 收集特效
  private playCollectEffect(x: number, y: number) {
    // 粒子爆發
    this.emitParticles({
      x, y,
      color: COLOR_PALETTE.collectibles.coin,
      count: 10,
      speed: 60,
      lifespan: 500,
    });
    
    // +1 文字動畫
    const text = this.add.text(x, y - 10, '+1', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#fbbf24',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: text,
      y: y - 40,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  // 輔助函數：調整顏色亮度
  private adjustBrightness(color: number, amount: number): number {
    const r = Math.min(255, Math.max(0, ((color >> 16) & 0xff) + amount));
    const g = Math.min(255, Math.max(0, ((color >> 8) & 0xff) + amount));
    const b = Math.min(255, Math.max(0, (color & 0xff) + amount));
    return (r << 16) | (g << 8) | b;
  }

  // 公開方法：執行指令佇列
  public executeCommands(commands: GameCommand[]): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.isExecuting) {
        resolve(false);
        return;
      }
      
      this.commandQueue = [...commands];
      this.isExecuting = true;
      this.clearPathTrail();
      
      this.executeNextCommand(resolve);
    });
  }

  private executeNextCommand(resolve: (success: boolean) => void) {
    if (this.commandQueue.length === 0) {
      this.isExecuting = false;
      const success = this.checkGoalReached();
      if (success) {
        this.playSuccessEffect();
      }
      this.eventHandlers.onAllCommandsComplete?.(success);
      resolve(success);
      return;
    }
    
    const command = this.commandQueue.shift()!;
    this.eventHandlers.onCommandStart?.(command);
    
    switch (command.type) {
      case 'moveForward':
        this.executeMoveForward(command.steps, () => {
          this.eventHandlers.onCommandComplete?.(command);
          this.executeNextCommand(resolve);
        });
        break;
      case 'turnLeft':
        this.executeTurn(-1, () => {
          this.eventHandlers.onCommandComplete?.(command);
          this.executeNextCommand(resolve);
        });
        break;
      case 'turnRight':
        this.executeTurn(1, () => {
          this.eventHandlers.onCommandComplete?.(command);
          this.executeNextCommand(resolve);
        });
        break;
      case 'collect':
        this.executeCollect(() => {
          this.eventHandlers.onCommandComplete?.(command);
          this.executeNextCommand(resolve);
        });
        break;
      default:
        this.executeNextCommand(resolve);
    }
  }

  private executeMoveForward(steps: number, onComplete: () => void) {
    if (!this.player || !this.mapConfig) {
      onComplete();
      return;
    }
    
    let remainingSteps = steps;
    
    const moveOneStep = () => {
      if (remainingSteps <= 0) {
        onComplete();
        return;
      }
      
      const direction = DIRECTION_VECTORS[this.playerDirection];
      const newX = this.playerGridX + direction.x;
      const newY = this.playerGridY + direction.y;
      
      // 檢查邊界
      if (!this.isValidPosition(newX, newY)) {
        this.playCollisionEffect();
        this.eventHandlers.onCollision?.();
        onComplete();
        return;
      }
      
      // 檢查障礙物
      if (this.isObstacle(newX, newY)) {
        this.playCollisionEffect();
        this.eventHandlers.onCollision?.();
        onComplete();
        return;
      }
      
      // 添加路徑軌跡
      this.addPathTrail(this.playerGridX, this.playerGridY);
      
      // 更新位置
      this.playerGridX = newX;
      this.playerGridY = newY;
      
      // 計算新的螢幕座標
      const { width, height } = this.cameras.main;
      const { gridWidth, gridHeight } = this.mapConfig!;
      const mapWidth = gridWidth * TILE_SIZE;
      const mapHeight = gridHeight * TILE_SIZE;
      const offsetX = (width - mapWidth) / 2;
      const offsetY = (height - mapHeight) / 2;
      
      const targetX = offsetX + newX * TILE_SIZE + TILE_SIZE / 2;
      const targetY = offsetY + newY * TILE_SIZE + TILE_SIZE / 2;
      
      // 跳躍式移動動畫
      this.tweens.add({
        targets: this.player,
        x: targetX,
        y: targetY,
        duration: 250,
        ease: 'Quad.easeInOut',
        onUpdate: () => {
          // 添加彈跳效果
          if (this.playerBody) {
            const progress = this.tweens.getTweensOf(this.player!)[0]?.progress || 0;
            const bounce = Math.sin(progress * Math.PI) * 0.15;
            this.playerBody.setScale(1 - bounce * 0.5, 1 + bounce);
          }
        },
        onComplete: () => {
          // 落地效果
          if (this.playerBody) {
            this.tweens.add({
              targets: this.playerBody,
              scaleX: 1.15,
              scaleY: 0.85,
              duration: 80,
              yoyo: true,
              ease: 'Quad.out',
            });
          }
          
          // 檢查是否收集到物品
          this.checkCollectible();
          // 檢查是否到達終點
          if (this.checkGoalReached()) {
            this.eventHandlers.onGoalReached?.();
          }
          remainingSteps--;
          this.time.delayedCall(80, moveOneStep);
        },
      });
    };
    
    moveOneStep();
  }

  private executeTurn(direction: number, onComplete: () => void) {
    if (!this.player) {
      onComplete();
      return;
    }
    
    // 更新方向
    this.playerDirection = ((this.playerDirection + direction + 4) % 4) as DirectionValue;
    
    // 旋轉動畫（帶彈跳）
    const currentAngle = this.player.angle;
    const targetAngle = currentAngle + (direction * 90);
    
    this.tweens.add({
      targets: this.player,
      angle: targetAngle,
      duration: 180,
      ease: 'Back.easeOut',
      onComplete,
    });
  }

  private executeCollect(onComplete: () => void) {
    const key = `${this.playerGridX},${this.playerGridY}`;
    const collectible = this.collectibles.get(key);
    
    if (collectible) {
      const { x, y } = collectible;
      
      // 收集動畫
      this.tweens.add({
        targets: collectible,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 300,
        ease: 'Back.easeIn',
        onComplete: () => {
          this.playCollectEffect(x, y);
          collectible.destroy();
          this.collectibles.delete(key);
          this.collectedItems.push(key);
          this.eventHandlers.onCollect?.(key);
          onComplete();
        },
      });
    } else {
      onComplete();
    }
  }

  private isValidPosition(x: number, y: number): boolean {
    if (!this.mapConfig) return false;
    return x >= 0 && x < this.mapConfig.gridWidth && y >= 0 && y < this.mapConfig.gridHeight;
  }

  private isObstacle(x: number, y: number): boolean {
    if (!this.mapConfig) return true;
    const tile = this.mapConfig.tiles.find(t => t.x === x && t.y === y);
    return tile?.type === TileType.WALL || tile?.type === TileType.OBSTACLE;
  }

  private checkCollectible() {
    const key = `${this.playerGridX},${this.playerGridY}`;
    if (this.collectibles.has(key)) {
      this.executeCollect(() => {});
    }
  }

  private checkGoalReached(): boolean {
    if (!this.mapConfig) return false;
    return this.playerGridX === this.mapConfig.goal.x && 
           this.playerGridY === this.mapConfig.goal.y;
  }

  private addPathTrail(x: number, y: number) {
    if (!this.mapConfig) return;
    
    const { width, height } = this.cameras.main;
    const { gridWidth, gridHeight } = this.mapConfig;
    const mapWidth = gridWidth * TILE_SIZE;
    const mapHeight = gridHeight * TILE_SIZE;
    const offsetX = (width - mapWidth) / 2;
    const offsetY = (height - mapHeight) / 2;
    
    const trailX = offsetX + x * TILE_SIZE + TILE_SIZE / 2;
    const trailY = offsetY + y * TILE_SIZE + TILE_SIZE / 2;
    
    // 更漂亮的路徑軌跡
    const trail = this.add.circle(trailX, trailY, TILE_SIZE / 5, COLOR_PALETTE.effects.trail, 0.6);
    trail.setStrokeStyle(1, 0xffffff, 0.3);
    this.pathTrail.push(trail);
    
    // 路徑漸隱動畫
    this.tweens.add({
      targets: trail,
      alpha: 0.2,
      scale: 0.6,
      duration: 2000,
      ease: 'Power2',
    });
  }

  private clearPathTrail() {
    this.pathTrail.forEach(trail => trail.destroy());
    this.pathTrail = [];
  }

  // 公開方法：重置關卡
  public resetLevel() {
    this.clearPathTrail();
    this.collectedItems = [];
    this.scene.restart({ mapConfig: this.mapConfig, events: this.eventHandlers });
  }

  // 公開方法：更新地圖配置
  public updateMapConfig(mapConfig: MapConfig, region?: string) {
    this.mapConfig = mapConfig;
    this.scene.restart({ mapConfig, events: this.eventHandlers, region });
  }

  // 公開方法：設置事件處理器
  public setEventHandlers(handlers: LevelSceneEvents) {
    this.eventHandlers = handlers;
  }

  // 公開方法：獲取玩家當前位置
  public getPlayerPosition() {
    return {
      x: this.playerGridX,
      y: this.playerGridY,
      direction: this.playerDirection,
    };
  }

  // 公開方法：檢查是否正在執行
  public isCommandExecuting(): boolean {
    return this.isExecuting;
  }
}
