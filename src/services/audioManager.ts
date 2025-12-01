import { Howl, Howler } from 'howler';

type SoundName = 
  | 'click' 
  | 'hover' 
  | 'success' 
  | 'error' 
  | 'levelUp' 
  | 'achievement' 
  | 'coin' 
  | 'star'
  | 'openChest'
  | 'equip'
  | 'move'
  | 'turn'
  | 'collect'
  | 'collision';

type BGMTrack = 'forest' | 'temple' | 'castle' | 'menu' | 'victory';

// 合成音效產生器（用於在沒有音效檔案時產生程式化音效）
class SynthAudio {
  private audioContext: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  // 播放簡單的音調
  playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      // 靜默失敗
    }
  }

  // 點擊音效
  click() {
    this.playTone(800, 0.05, 'square', 0.2);
  }

  // 移動音效
  move() {
    this.playTone(400, 0.08, 'sine', 0.15);
    setTimeout(() => this.playTone(500, 0.05, 'sine', 0.1), 50);
  }

  // 轉向音效
  turn() {
    this.playTone(600, 0.06, 'triangle', 0.15);
  }

  // 收集音效
  collect() {
    this.playTone(523, 0.1, 'sine', 0.3);
    setTimeout(() => this.playTone(659, 0.1, 'sine', 0.25), 80);
    setTimeout(() => this.playTone(784, 0.15, 'sine', 0.2), 160);
  }

  // 成功音效
  success() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.25 - i * 0.04), i * 100);
    });
  }

  // 錯誤音效
  error() {
    this.playTone(200, 0.15, 'sawtooth', 0.3);
    setTimeout(() => this.playTone(150, 0.2, 'sawtooth', 0.25), 100);
  }

  // 碰撞音效
  collision() {
    this.playTone(150, 0.1, 'square', 0.25);
  }

  // 升級音效
  levelUp() {
    const notes = [392, 494, 587, 784, 988];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.15, 'sine', 0.3 - i * 0.03), i * 80);
    });
  }

  // 成就音效
  achievement() {
    this.playTone(784, 0.15, 'sine', 0.3);
    setTimeout(() => this.playTone(988, 0.15, 'sine', 0.25), 100);
    setTimeout(() => this.playTone(1175, 0.25, 'sine', 0.3), 200);
  }

  // 金幣音效
  coin() {
    this.playTone(988, 0.08, 'square', 0.2);
    setTimeout(() => this.playTone(1319, 0.1, 'square', 0.15), 60);
  }

  // 星星音效
  star() {
    this.playTone(1047, 0.1, 'sine', 0.25);
    setTimeout(() => this.playTone(1319, 0.1, 'sine', 0.2), 80);
    setTimeout(() => this.playTone(1568, 0.15, 'sine', 0.15), 160);
  }

  // 開箱音效
  openChest() {
    this.playTone(300, 0.1, 'sawtooth', 0.2);
    setTimeout(() => this.playTone(400, 0.1, 'sine', 0.25), 100);
    setTimeout(() => this.playTone(600, 0.15, 'sine', 0.2), 200);
  }

  // 裝備音效
  equip() {
    this.playTone(500, 0.08, 'triangle', 0.2);
    setTimeout(() => this.playTone(700, 0.1, 'triangle', 0.15), 80);
  }

  // 懸停音效
  hover() {
    this.playTone(600, 0.03, 'sine', 0.1);
  }
}

/**
 * 音效管理器
 * 使用 Howler.js 管理遊戲音效和背景音樂
 * 支援程式合成音效作為後備方案
 */
class AudioManager {
  private sounds: Map<SoundName, Howl> = new Map();
  private bgm: Howl | null = null;
  private currentBGM: BGMTrack | null = null;
  private volume = 0.7;
  private soundEnabled = true;
  private musicEnabled = true;
  private initialized = false;
  private useSynthAudio = true; // 使用合成音效
  private synthAudio: SynthAudio;

  constructor() {
    this.synthAudio = new SynthAudio();
  }

  /**
   * 初始化音效（需要用戶互動後才能播放）
   */
  init(): void {
    if (this.initialized) return;

    // 嘗試載入外部音效檔案
    const soundFiles: Record<SoundName, string> = {
      click: '/audio/sfx/click.mp3',
      hover: '/audio/sfx/hover.mp3',
      success: '/audio/sfx/success.mp3',
      error: '/audio/sfx/error.mp3',
      levelUp: '/audio/sfx/level-up.mp3',
      achievement: '/audio/sfx/achievement.mp3',
      coin: '/audio/sfx/coin.mp3',
      star: '/audio/sfx/star.mp3',
      openChest: '/audio/sfx/open-chest.mp3',
      equip: '/audio/sfx/equip.mp3',
      move: '/audio/sfx/move.mp3',
      turn: '/audio/sfx/turn.mp3',
      collect: '/audio/sfx/collect.mp3',
      collision: '/audio/sfx/collision.mp3',
    };

    // 嘗試載入每個音效，如果失敗則使用合成音效
    Object.entries(soundFiles).forEach(([name, src]) => {
      const sound = new Howl({
        src: [src],
        volume: this.volume,
        preload: true,
        onloaderror: () => {
          // 載入失敗時靜默處理，將使用合成音效
          console.debug(`Audio file not found: ${src}, using synth audio`);
        },
      });
      this.sounds.set(name as SoundName, sound);
    });

    this.initialized = true;
  }

  /**
   * 播放音效
   */
  play(soundName: SoundName): void {
    if (!this.soundEnabled) return;
    
    // 確保初始化
    if (!this.initialized) {
      this.init();
    }
    
    const sound = this.sounds.get(soundName);
    
    // 嘗試播放 Howl 音效
    if (sound && sound.state() === 'loaded') {
      sound.volume(this.volume);
      sound.play();
      return;
    }
    
    // 使用合成音效作為後備
    if (this.useSynthAudio) {
      this.playSynthSound(soundName);
    }
  }

  /**
   * 播放合成音效
   */
  private playSynthSound(soundName: SoundName): void {
    switch (soundName) {
      case 'click':
        this.synthAudio.click();
        break;
      case 'hover':
        this.synthAudio.hover();
        break;
      case 'success':
        this.synthAudio.success();
        break;
      case 'error':
        this.synthAudio.error();
        break;
      case 'levelUp':
        this.synthAudio.levelUp();
        break;
      case 'achievement':
        this.synthAudio.achievement();
        break;
      case 'coin':
        this.synthAudio.coin();
        break;
      case 'star':
        this.synthAudio.star();
        break;
      case 'openChest':
        this.synthAudio.openChest();
        break;
      case 'equip':
        this.synthAudio.equip();
        break;
      case 'move':
        this.synthAudio.move();
        break;
      case 'turn':
        this.synthAudio.turn();
        break;
      case 'collect':
        this.synthAudio.collect();
        break;
      case 'collision':
        this.synthAudio.collision();
        break;
    }
  }

  /**
   * 播放背景音樂
   */
  playBGM(track: BGMTrack): void {
    if (this.currentBGM === track) return;

    // 淡出當前音樂
    if (this.bgm) {
      this.bgm.fade(this.volume * 0.5, 0, 500);
      setTimeout(() => {
        this.bgm?.stop();
        this.bgm?.unload();
      }, 500);
    }

    const bgmFiles: Record<BGMTrack, string> = {
      forest: '/audio/bgm/forest.mp3',
      temple: '/audio/bgm/temple.mp3',
      castle: '/audio/bgm/castle.mp3',
      menu: '/audio/bgm/menu.mp3',
      victory: '/audio/bgm/victory.mp3',
    };

    this.bgm = new Howl({
      src: [bgmFiles[track]],
      loop: true,
      volume: 0,
      onloaderror: () => {
        // BGM 載入失敗時靜默處理
        console.debug(`BGM file not found: ${bgmFiles[track]}`);
      },
    });

    this.currentBGM = track;

    if (this.musicEnabled) {
      this.bgm.play();
      this.bgm.fade(0, this.volume * 0.5, 1000);
    }
  }

  /**
   * 停止背景音樂
   */
  stopBGM(): void {
    if (this.bgm) {
      this.bgm.fade(this.volume * 0.5, 0, 500);
      setTimeout(() => {
        this.bgm?.stop();
        this.currentBGM = null;
      }, 500);
    }
  }

  /**
   * 暫停背景音樂
   */
  pauseBGM(): void {
    this.bgm?.pause();
  }

  /**
   * 恢復背景音樂
   */
  resumeBGM(): void {
    if (this.musicEnabled) {
      this.bgm?.play();
    }
  }

  /**
   * 設定主音量
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    Howler.volume(this.volume);

    // 更新所有音效音量
    this.sounds.forEach(sound => {
      sound.volume(this.volume);
    });

    // 更新 BGM 音量
    if (this.bgm) {
      this.bgm.volume(this.volume * 0.5);
    }
  }

  /**
   * 取得當前音量
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * 切換音效開關
   */
  toggleSound(): boolean {
    this.soundEnabled = !this.soundEnabled;
    return this.soundEnabled;
  }

  /**
   * 設定音效開關
   */
  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  /**
   * 切換音樂開關
   */
  toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    
    if (this.musicEnabled) {
      this.bgm?.play();
    } else {
      this.bgm?.pause();
    }
    
    return this.musicEnabled;
  }

  /**
   * 設定音樂開關
   */
  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    
    if (enabled) {
      this.bgm?.play();
    } else {
      this.bgm?.pause();
    }
  }

  /**
   * 設定是否使用合成音效
   */
  setUseSynthAudio(enabled: boolean): void {
    this.useSynthAudio = enabled;
  }

  /**
   * 靜音所有
   */
  muteAll(): void {
    Howler.mute(true);
  }

  /**
   * 取消靜音
   */
  unmuteAll(): void {
    Howler.mute(false);
  }

  /**
   * 取得音效開關狀態
   */
  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  /**
   * 取得音樂開關狀態
   */
  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }
}

// 單例模式
export const audioManager = new AudioManager();

// 導出類型供其他模組使用
export type { SoundName, BGMTrack };
