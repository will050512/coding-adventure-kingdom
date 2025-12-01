import Dexie, { type Table } from 'dexie';
import type { Player, Progress, Achievement, Equipment, DailyLogin } from '@/types';

/**
 * 程式冒險王國資料庫
 * 使用 Dexie.js 封裝 IndexedDB
 */
class GameDatabase extends Dexie {
  player!: Table<Player>;
  progress!: Table<Progress>;
  achievements!: Table<Achievement>;
  equipment!: Table<Equipment>;
  dailyLogin!: Table<DailyLogin>;

  constructor() {
    super('CodingAdventureKingdom');

    this.version(1).stores({
      player: '++id, name',
      progress: '++id, levelId, completed',
      achievements: '++id, achievementId',
      equipment: '++id, itemId, equipped',
      dailyLogin: '++id, date',
    });
  }
}

export const db = new GameDatabase();

// ===== Player 操作 =====

export async function getPlayer(): Promise<Player | undefined> {
  return db.player.toCollection().first();
}

export async function createPlayer(player: Omit<Player, 'id'>): Promise<number> {
  return db.player.add(player as Player);
}

export async function updatePlayer(id: number, updates: Partial<Player>): Promise<void> {
  await db.player.update(id, { ...updates, updatedAt: new Date() });
}

export async function deletePlayer(id: number): Promise<void> {
  await db.player.delete(id);
}

// ===== Progress 操作 =====

export async function getProgress(levelId: string): Promise<Progress | undefined> {
  return db.progress.where('levelId').equals(levelId).first();
}

export async function getAllProgress(): Promise<Progress[]> {
  return db.progress.toArray();
}

export async function saveProgress(progress: Omit<Progress, 'id'>): Promise<number> {
  const existing = await getProgress(progress.levelId);
  if (existing?.id) {
    // 只在獲得更多星星時更新
    if (progress.stars > existing.stars) {
      await db.progress.update(existing.id, {
        stars: progress.stars,
        bestCode: progress.bestCode,
        completedAt: progress.completedAt,
      });
    }
    return existing.id;
  }
  return db.progress.add(progress as Progress);
}

export async function getCompletedLevelsCount(): Promise<number> {
  return db.progress.where('completed').equals(1).count();
}

export async function getTotalStars(): Promise<number> {
  const allProgress = await getAllProgress();
  return allProgress.reduce((sum, p) => sum + p.stars, 0);
}

// ===== Achievement 操作 =====

export async function getAchievements(): Promise<Achievement[]> {
  return db.achievements.toArray();
}

export async function unlockAchievement(achievementId: string): Promise<number | null> {
  const existing = await db.achievements.where('achievementId').equals(achievementId).first();
  if (existing) return null; // 已解鎖

  return db.achievements.add({
    achievementId,
    unlockedAt: new Date(),
  } as Achievement);
}

export async function isAchievementUnlocked(achievementId: string): Promise<boolean> {
  const achievement = await db.achievements.where('achievementId').equals(achievementId).first();
  return !!achievement;
}

// ===== Equipment 操作 =====

export async function getOwnedEquipment(): Promise<Equipment[]> {
  return db.equipment.toArray();
}

export async function getEquippedItems(): Promise<Equipment[]> {
  return db.equipment.where('equipped').equals(1).toArray();
}

export async function purchaseEquipment(itemId: string): Promise<number | null> {
  const existing = await db.equipment.where('itemId').equals(itemId).first();
  if (existing) return null; // 已擁有

  return db.equipment.add({
    itemId,
    equipped: false,
    purchasedAt: new Date(),
  } as Equipment);
}

export async function equipItem(itemId: string, slot: string): Promise<void> {
  // 先取消該部位已裝備的物品
  const allEquipment = await getOwnedEquipment();
  for (const eq of allEquipment) {
    if (eq.equipped && eq.id) {
      // 這裡需要檢查是否是同一個 slot
      await db.equipment.update(eq.id, { equipped: false });
    }
  }

  // 裝備新物品
  const item = await db.equipment.where('itemId').equals(itemId).first();
  if (item?.id) {
    await db.equipment.update(item.id, { equipped: true });
  }
}

export async function unequipItem(itemId: string): Promise<void> {
  const item = await db.equipment.where('itemId').equals(itemId).first();
  if (item?.id) {
    await db.equipment.update(item.id, { equipped: false });
  }
}

// ===== DailyLogin 操作 =====

export async function getTodayLogin(): Promise<DailyLogin | undefined> {
  const today = new Date().toISOString().split('T')[0];
  return db.dailyLogin.where('date').equals(today).first();
}

export async function getLoginStreak(): Promise<number> {
  const logins = await db.dailyLogin.orderBy('date').reverse().toArray();
  if (logins.length === 0) return 0;

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < logins.length; i++) {
    const loginDate = new Date(logins[i].date);
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);

    if (loginDate.toISOString().split('T')[0] === expectedDate.toISOString().split('T')[0]) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export async function recordDailyLogin(): Promise<DailyLogin> {
  const today = new Date().toISOString().split('T')[0];
  const existing = await getTodayLogin();

  if (existing) {
    return existing;
  }

  const streak = await getLoginStreak();
  const newDay = (streak % 7) + 1; // 循環 1-7

  const login: Omit<DailyLogin, 'id'> = {
    date: today,
    day: newDay,
    rewardClaimed: false,
  };

  const id = await db.dailyLogin.add(login as DailyLogin);
  return { ...login, id } as DailyLogin;
}

export async function claimDailyReward(): Promise<boolean> {
  const today = await getTodayLogin();
  if (!today || today.rewardClaimed) return false;

  if (today.id) {
    await db.dailyLogin.update(today.id, { rewardClaimed: true });
  }
  return true;
}

// ===== 匯出/匯入功能 =====

export interface ExportData {
  version: number;
  exportedAt: string;
  player: Player[];
  progress: Progress[];
  achievements: Achievement[];
  equipment: Equipment[];
  dailyLogin: DailyLogin[];
}

export async function exportData(): Promise<string> {
  const data: ExportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    player: await db.player.toArray(),
    progress: await db.progress.toArray(),
    achievements: await db.achievements.toArray(),
    equipment: await db.equipment.toArray(),
    dailyLogin: await db.dailyLogin.toArray(),
  };
  return JSON.stringify(data, null, 2);
}

export async function importData(jsonString: string): Promise<boolean> {
  try {
    const data: ExportData = JSON.parse(jsonString);

    // 驗證版本
    if (data.version !== 1) {
      throw new Error('不支援的資料版本');
    }

    await db.transaction('rw', [db.player, db.progress, db.achievements, db.equipment, db.dailyLogin], async () => {
      // 清除現有資料
      await db.player.clear();
      await db.progress.clear();
      await db.achievements.clear();
      await db.equipment.clear();
      await db.dailyLogin.clear();

      // 匯入新資料
      if (data.player?.length) await db.player.bulkAdd(data.player);
      if (data.progress?.length) await db.progress.bulkAdd(data.progress);
      if (data.achievements?.length) await db.achievements.bulkAdd(data.achievements);
      if (data.equipment?.length) await db.equipment.bulkAdd(data.equipment);
      if (data.dailyLogin?.length) await db.dailyLogin.bulkAdd(data.dailyLogin);
    });

    return true;
  } catch (error) {
    console.error('匯入資料失敗:', error);
    return false;
  }
}

// ===== 重置資料 =====

export async function resetAllData(): Promise<void> {
  await db.transaction('rw', [db.player, db.progress, db.achievements, db.equipment, db.dailyLogin], async () => {
    await db.player.clear();
    await db.progress.clear();
    await db.achievements.clear();
    await db.equipment.clear();
    await db.dailyLogin.clear();
  });
}
