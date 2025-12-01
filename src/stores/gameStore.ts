import { create } from 'zustand';
import type { Progress, Level, Region } from '@/types';
import { getAllProgress, saveProgress, getCompletedLevelsCount, getTotalStars } from '@/services/database';

interface GameState {
  // 進度狀態
  progress: Progress[];
  currentLevelId: string | null;
  currentRegion: Region;
  
  // 統計
  completedLevels: number;
  totalStars: number;
  
  // 載入狀態
  isLoading: boolean;
  
  // Actions
  loadProgress: () => Promise<void>;
  setCurrentLevel: (levelId: string | null) => void;
  setCurrentRegion: (region: Region) => void;
  completeLevel: (levelId: string, stars: number, code: string) => Promise<void>;
  getLevelProgress: (levelId: string) => Progress | undefined;
  isLevelUnlocked: (level: Level, allLevels: Level[]) => boolean;
  refreshStats: () => Promise<void>;
}

export const useGameStore = create<GameState>()((set, get) => ({
  progress: [],
  currentLevelId: null,
  currentRegion: 'logic-forest',
  completedLevels: 0,
  totalStars: 0,
  isLoading: true,

  loadProgress: async () => {
    set({ isLoading: true });
    try {
      const progress = await getAllProgress();
      const completedLevels = await getCompletedLevelsCount();
      const totalStars = await getTotalStars();
      set({ progress, completedLevels, totalStars, isLoading: false });
    } catch (error) {
      console.error('載入進度失敗:', error);
      set({ isLoading: false });
    }
  },

  setCurrentLevel: (levelId) => {
    set({ currentLevelId: levelId });
  },

  setCurrentRegion: (region) => {
    set({ currentRegion: region });
  },

  completeLevel: async (levelId, stars, code) => {
    try {
      await saveProgress({
        levelId,
        stars,
        completed: true,
        bestCode: code,
        attempts: 1,
        completedAt: new Date(),
      });

      // 重新載入進度
      await get().loadProgress();
    } catch (error) {
      console.error('儲存進度失敗:', error);
      throw error;
    }
  },

  getLevelProgress: (levelId) => {
    return get().progress.find(p => p.levelId === levelId);
  },

  isLevelUnlocked: (level, allLevels) => {
    // 第一關永遠解鎖
    if (level.order === 1) return true;

    // 找到前一關
    const previousLevel = allLevels.find(
      l => l.region === level.region && l.order === level.order - 1
    );

    if (!previousLevel) {
      // 如果是新區域的第一關，檢查前一區域是否完成
      const regionOrder: Region[] = ['logic-forest', 'js-temple', 'python-castle'];
      const currentRegionIndex = regionOrder.indexOf(level.region);
      
      if (currentRegionIndex > 0) {
        // 檢查前一區域的 BOSS 關是否完成
        const previousRegion = regionOrder[currentRegionIndex - 1] as Region;
        const bossLevel = allLevels.find(
          l => l.region === previousRegion && l.isBoss
        );
        
        if (bossLevel) {
          const bossProgress = get().getLevelProgress(bossLevel.id);
          return bossProgress?.completed || false;
        }
      }
      
      return level.order === 1;
    }

    // 檢查前一關是否完成
    const previousProgress = get().getLevelProgress(previousLevel.id);
    return previousProgress?.completed || false;
  },

  refreshStats: async () => {
    const completedLevels = await getCompletedLevelsCount();
    const totalStars = await getTotalStars();
    set({ completedLevels, totalStars });
  },
}));
