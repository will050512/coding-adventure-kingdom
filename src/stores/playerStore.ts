import { create } from 'zustand';
import type { Player, AvatarConfig } from '@/types';
import { getPlayer, createPlayer, updatePlayer, deletePlayer } from '@/services/database';

interface PlayerState {
  player: Player | null;
  isLoading: boolean;
  
  // Actions
  loadPlayer: () => Promise<void>;
  createNewPlayer: (name: string, avatar: AvatarConfig) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  spendCoins: (amount: number) => Promise<boolean>;
  updateAvatar: (avatar: AvatarConfig) => Promise<void>;
  deleteCurrentPlayer: () => Promise<void>;
  // 物品與裝備
  addToInventory: (itemId: string) => Promise<void>;
  equipItem: (slot: string, itemId: string) => Promise<void>;
  unequipItem: (slot: string) => Promise<void>;
  // 成就
  unlockAchievement: (achievementId: string) => Promise<void>;
  // 關卡進度
  completeLevel: (levelId: number, stars: number) => Promise<void>;
}

// XP 升級表
const XP_PER_LEVEL = [
  0,      // Level 1
  100,    // Level 2
  250,    // Level 3
  500,    // Level 4
  800,    // Level 5
  1200,   // Level 6
  1700,   // Level 7
  2300,   // Level 8
  3000,   // Level 9
  4000,   // Level 10
  5000,   // Level 11+
];

function calculateLevel(xp: number): number {
  let level = 1;
  let totalXP = 0;

  for (let i = 1; i < XP_PER_LEVEL.length; i++) {
    totalXP += XP_PER_LEVEL[i];
    if (xp >= totalXP) {
      level = i + 1;
    } else {
      break;
    }
  }

  // 超過 Level 10 後，每 5000 XP 升一級
  if (level >= 10) {
    const extraXP = xp - totalXP;
    level += Math.floor(extraXP / 5000);
  }

  return level;
}

export function getXPForNextLevel(level: number): number {
  if (level < XP_PER_LEVEL.length) {
    return XP_PER_LEVEL[level];
  }
  return 5000;
}

export function getCurrentLevelProgress(xp: number, level: number): { current: number; required: number } {
  let totalXP = 0;
  for (let i = 1; i < Math.min(level, XP_PER_LEVEL.length); i++) {
    totalXP += XP_PER_LEVEL[i];
  }
  
  if (level >= XP_PER_LEVEL.length) {
    totalXP += (level - XP_PER_LEVEL.length + 1) * 5000;
  }

  const currentLevelXP = xp - totalXP;
  const requiredXP = getXPForNextLevel(level);

  return {
    current: Math.max(0, currentLevelXP),
    required: requiredXP,
  };
}

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  player: null,
  isLoading: true,

  loadPlayer: async () => {
    set({ isLoading: true });
    try {
      const player = await getPlayer();
      set({ player: player || null, isLoading: false });
    } catch (error) {
      console.error('載入玩家資料失敗:', error);
      set({ player: null, isLoading: false });
    }
  },

  createNewPlayer: async (name, avatar) => {
    const newPlayer: Omit<Player, 'id'> = {
      name,
      level: 1,
      xp: 0,
      coins: 100, // 初始金幣
      avatar,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      const id = await createPlayer(newPlayer);
      set({ player: { ...newPlayer, id } as Player });
    } catch (error) {
      console.error('建立玩家失敗:', error);
      throw error;
    }
  },

  addXP: async (amount) => {
    const { player } = get();
    if (!player?.id) return;

    const newXP = player.xp + amount;
    const newLevel = calculateLevel(newXP);
    const leveledUp = newLevel > player.level;

    await updatePlayer(player.id, { xp: newXP, level: newLevel });
    set({
      player: { ...player, xp: newXP, level: newLevel },
    });

    // 如果升級，可以觸發升級事件
    if (leveledUp) {
      // TODO: 觸發升級動畫和音效
      console.log(`升級！現在是 Level ${newLevel}`);
    }
  },

  addCoins: async (amount) => {
    const { player } = get();
    if (!player?.id) return;

    const newCoins = player.coins + amount;
    await updatePlayer(player.id, { coins: newCoins });
    set({ player: { ...player, coins: newCoins } });
  },

  spendCoins: async (amount) => {
    const { player } = get();
    if (!player?.id) return false;

    if (player.coins < amount) {
      return false;
    }

    const newCoins = player.coins - amount;
    await updatePlayer(player.id, { coins: newCoins });
    set({ player: { ...player, coins: newCoins } });
    return true;
  },

  updateAvatar: async (avatar) => {
    const { player } = get();
    if (!player?.id) return;

    await updatePlayer(player.id, { avatar });
    set({ player: { ...player, avatar } });
  },

  deleteCurrentPlayer: async () => {
    const { player } = get();
    if (!player?.id) return;

    await deletePlayer(player.id);
    set({ player: null });
  },

  addToInventory: async (itemId: string) => {
    const { player } = get();
    if (!player?.id) return;

    const inventory = player.inventory || [];
    if (inventory.includes(itemId)) return; // 已擁有

    const newInventory = [...inventory, itemId];
    await updatePlayer(player.id, { inventory: newInventory } as Partial<Player>);
    set({ player: { ...player, inventory: newInventory } });
  },

  equipItem: async (slot: string, itemId: string) => {
    const { player } = get();
    if (!player?.id) return;

    const equipment = player.equipment || {};
    const newEquipment = { ...equipment, [slot]: itemId };
    await updatePlayer(player.id, { equipment: newEquipment } as Partial<Player>);
    set({ player: { ...player, equipment: newEquipment } });
  },

  unequipItem: async (slot: string) => {
    const { player } = get();
    if (!player?.id) return;

    const equipment = player.equipment || {};
    const newEquipment = { ...equipment };
    delete newEquipment[slot];
    await updatePlayer(player.id, { equipment: newEquipment } as Partial<Player>);
    set({ player: { ...player, equipment: newEquipment } });
  },

  unlockAchievement: async (achievementId: string) => {
    const { player } = get();
    if (!player?.id) return;

    const achievements = player.achievements || [];
    if (achievements.includes(achievementId)) return; // 已解鎖

    const newAchievements = [...achievements, achievementId];
    await updatePlayer(player.id, { achievements: newAchievements } as Partial<Player>);
    set({ player: { ...player, achievements: newAchievements } });
  },

  completeLevel: async (levelId: number, stars: number) => {
    const { player } = get();
    if (!player?.id) return;

    const completedLevels = player.completedLevels || [];
    const levelStars = player.levelStars || {};
    
    // 更新完成的關卡
    const newCompletedLevels = completedLevels.includes(levelId) 
      ? completedLevels 
      : [...completedLevels, levelId];
    
    // 更新星星（只保留最高分）
    const currentStars = levelStars[levelId] || 0;
    const newLevelStars = { ...levelStars, [levelId]: Math.max(currentStars, stars) };
    
    // 計算總星星數
    const totalStars = Object.values(newLevelStars).reduce((sum: number, s: number) => sum + s, 0);

    await updatePlayer(player.id, { 
      completedLevels: newCompletedLevels,
      levelStars: newLevelStars,
      totalStars,
    } as Partial<Player>);
    
    set({ 
      player: { 
        ...player, 
        completedLevels: newCompletedLevels,
        levelStars: newLevelStars,
        totalStars,
      } 
    });
  },
}));
