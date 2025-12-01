import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { achievements, achievementsByCategory, type Achievement } from '@/data/achievements';
import { usePlayerStore } from '@/stores/playerStore';

const categoryNames: Record<string, { name: string; icon: string }> = {
  progress: { name: '進度成就', icon: '📈' },
  skill: { name: '技能成就', icon: '🎯' },
  collection: { name: '收集成就', icon: '💎' },
  special: { name: '特殊成就', icon: '⭐' },
};

const rarityColors: Record<string, string> = {
  common: 'from-gray-400 to-gray-500',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-amber-400 to-orange-500',
};

const rarityGlow: Record<string, string> = {
  common: '',
  rare: 'shadow-blue-400/30',
  epic: 'shadow-purple-400/40 animate-pulse',
  legendary: 'shadow-amber-400/50 animate-pulse',
};

export function AchievementsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { player } = usePlayerStore();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  // 模擬已解鎖的成就（實際應該從 store 或 database 取得）
  const unlockedAchievements = useMemo(() => {
    // 根據玩家進度計算已解鎖的成就
    const unlocked = new Set<string>();
    
    // 簡單的模擬邏輯
    if (player && player.level >= 1) {
      unlocked.add('first-step');
    }
    if (player && player.xp >= 500) {
      unlocked.add('getting-started');
    }
    
    return unlocked;
  }, [player]);

  // 過濾成就
  const filteredAchievements = useMemo(() => {
    if (selectedCategory === 'all') return achievements;
    return achievementsByCategory[selectedCategory] || [];
  }, [selectedCategory]);

  // 計算進度
  const progress = {
    total: achievements.length,
    unlocked: unlockedAchievements.size,
    percentage: Math.round((unlockedAchievements.size / achievements.length) * 100),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 頂部導航 */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
          >
            <span>←</span>
            <span>{t('common.back', '返回')}</span>
          </button>
          
          <h1 className="text-2xl font-bold text-white">🏆 {t('achievements.title', '成就')}</h1>
          
          <div className="text-white/80">
            {progress.unlocked}/{progress.total}
          </div>
        </div>

        {/* 總進度 */}
        <Card variant="glass" className="mb-6 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-medium">{t('achievements.progress', '成就進度')}</span>
            <span className="text-white/80">{progress.percentage}%</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.percentage}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
            />
          </div>
        </Card>

        {/* 分類標籤 */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === 'all'
                ? 'bg-white text-gray-900'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            全部 ({achievements.length})
          </button>
          {Object.entries(categoryNames).map(([key, { name, icon }]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === key
                  ? 'bg-white text-gray-900'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {icon} {name} ({achievementsByCategory[key]?.length || 0})
            </button>
          ))}
        </div>

        {/* 成就網格 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAchievements.map((achievement, index) => {
            const isUnlocked = unlockedAchievements.has(achievement.id);
            
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  onClick={() => setSelectedAchievement(achievement)}
                  className={`w-full aspect-square rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${
                    isUnlocked
                      ? `bg-gradient-to-br ${rarityColors[achievement.rarity]} shadow-lg ${rarityGlow[achievement.rarity]}`
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <span className={`text-4xl ${!isUnlocked && 'grayscale opacity-50'}`}>
                    {achievement.icon}
                  </span>
                  <span className={`text-xs font-medium text-center ${isUnlocked ? 'text-white' : 'text-white/50'}`}>
                    {achievement.name}
                  </span>
                  {!isUnlocked && (
                    <span className="text-2xl absolute">🔒</span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* 成就詳情彈窗 */}
        <AnimatePresence>
          {selectedAchievement && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
              onClick={() => setSelectedAchievement(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className={`bg-gradient-to-br ${rarityColors[selectedAchievement.rarity]} rounded-2xl p-6 max-w-sm w-full shadow-2xl`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <span className="text-6xl">{selectedAchievement.icon}</span>
                  <h3 className="text-xl font-bold text-white mt-4">{selectedAchievement.name}</h3>
                  <p className="text-white/80 mt-2">{selectedAchievement.description}</p>
                  
                  <div className="mt-4 p-3 bg-black/20 rounded-lg">
                    <p className="text-sm text-white/60 mb-2">獎勵</p>
                    <div className="flex justify-center gap-4">
                      <span className="text-amber-300">💰 {selectedAchievement.reward.coins}</span>
                      <span className="text-blue-300">✨ {selectedAchievement.reward.xp} XP</span>
                    </div>
                    {selectedAchievement.reward.item && (
                      <p className="text-purple-300 mt-1">🎁 {selectedAchievement.reward.item}</p>
                    )}
                  </div>
                  
                  <div className="mt-4 flex justify-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedAchievement.rarity === 'legendary' ? 'bg-amber-500/30 text-amber-200' :
                      selectedAchievement.rarity === 'epic' ? 'bg-purple-500/30 text-purple-200' :
                      selectedAchievement.rarity === 'rare' ? 'bg-blue-500/30 text-blue-200' :
                      'bg-gray-500/30 text-gray-200'
                    }`}>
                      {selectedAchievement.rarity === 'legendary' ? '傳說' :
                       selectedAchievement.rarity === 'epic' ? '史詩' :
                       selectedAchievement.rarity === 'rare' ? '稀有' : '普通'}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={() => setSelectedAchievement(null)}
                  className="mt-6 w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white font-medium transition-colors"
                >
                  關閉
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AchievementsPage;
