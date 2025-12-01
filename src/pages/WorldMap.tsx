import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, StarRating } from '@/components/ui';
import { useGameStore, usePlayerStore } from '@/stores';
import { allLevels } from '@/data';
import { audioManager } from '@/services/audioManager';
import type { Level } from '@/types';

// 區域設定 - 使用新的區域 ID
type MapRegion = 'logic-forest' | 'js-temple' | 'python-castle';

const REGION_CONFIG: Record<MapRegion, { name: string; icon: string; bgClass: string; color: string; gradient: string }> = {
  'logic-forest': { 
    name: '邏輯森林', 
    icon: '🌲', 
    bgClass: 'from-emerald-900/50 to-green-800/50', 
    color: '#22c55e',
    gradient: 'from-emerald-500 to-green-600',
  },
  'js-temple': { 
    name: 'JavaScript 神殿', 
    icon: '🏛️', 
    bgClass: 'from-amber-900/50 to-yellow-800/50', 
    color: '#f59e0b',
    gradient: 'from-amber-500 to-yellow-600',
  },
  'python-castle': { 
    name: 'Python 城堡', 
    icon: '🏰', 
    bgClass: 'from-violet-900/50 to-purple-800/50', 
    color: '#8b5cf6',
    gradient: 'from-violet-500 to-purple-600',
  },
};

// 圓形進度組件
const CircularProgress: React.FC<{ 
  progress: number; 
  size?: number; 
  strokeWidth?: number;
  color: string;
}> = ({ progress, size = 60, strokeWidth = 4, color }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      {/* 背景圓 */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* 進度圓 */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{
          strokeDasharray: circumference,
        }}
      />
    </svg>
  );
};

// 區域進度卡片
const RegionProgressCard: React.FC<{
  region: MapRegion;
  levels: Level[];
  getLevelProgress: (levelId: string) => { completed: boolean; stars: number } | undefined;
  isActive: boolean;
  onClick: () => void;
}> = ({ region, levels, getLevelProgress, isActive, onClick }) => {
  const config = REGION_CONFIG[region];
  const completedCount = levels.filter(l => getLevelProgress(l.id)?.completed).length;
  const totalStars = levels.reduce((acc, l) => acc + (getLevelProgress(l.id)?.stars || 0), 0);
  const maxStars = levels.length * 3;
  const progress = levels.length > 0 ? (completedCount / levels.length) * 100 : 0;

  return (
    <motion.button
      onClick={() => {
        audioManager.play('click');
        onClick();
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all w-full
        ${isActive
          ? 'bg-white/15 border-2 shadow-lg'
          : 'bg-white/5 border border-white/10 hover:bg-white/10'
        }
      `}
      style={{ borderColor: isActive ? config.color : undefined }}
    >
      {/* 進度環 */}
      <div className="relative flex-shrink-0">
        <CircularProgress progress={progress} color={config.color} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl">{config.icon}</span>
        </div>
      </div>

      {/* 區域資訊 */}
      <div className="flex-1 text-left">
        <p className={`font-bold ${isActive ? 'text-white' : 'text-slate-300'}`}>
          {config.name}
        </p>
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span>{completedCount}/{levels.length} 關</span>
          <span className="flex items-center gap-1">
            <span className="text-yellow-400">⭐</span>
            {totalStars}/{maxStars}
          </span>
        </div>
      </div>

      {/* 完成標記 */}
      {completedCount === levels.length && levels.length > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-2xl"
        >
          ✨
        </motion.span>
      )}
    </motion.button>
  );
};

// 關卡連線組件
const LevelConnections: React.FC<{
  levels: Level[];
  getLevelProgress: (levelId: string) => { completed: boolean; stars: number } | undefined;
  isLevelUnlocked: (level: Level, levels: Level[]) => boolean;
  columns: number;
}> = ({ levels, getLevelProgress, isLevelUnlocked, columns }) => {
  // 計算連線（只在同行或相鄰行之間）
  const connections: Array<{ from: number; to: number; completed: boolean }> = [];
  
  for (let i = 0; i < levels.length - 1; i++) {
    const fromCompleted = getLevelProgress(levels[i].id)?.completed || false;
    const toUnlocked = isLevelUnlocked(levels[i + 1], levels);
    connections.push({
      from: i,
      to: i + 1,
      completed: fromCompleted && toUnlocked,
    });
  }

  return (
    <svg 
      className="absolute inset-0 pointer-events-none" 
      style={{ zIndex: 0 }}
    >
      <defs>
        <linearGradient id="line-gradient-active" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22c55e" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#4ade80" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="line-gradient-inactive" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748b" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#64748b" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {connections.map((conn, idx) => {
        const fromCol = conn.from % columns;
        const fromRow = Math.floor(conn.from / columns);
        const toCol = conn.to % columns;
        const toRow = Math.floor(conn.to / columns);

        // 計算中心點位置（基於 grid 佈局）
        const cellWidth = 100 / columns;
        const fromX = (fromCol + 0.5) * cellWidth;
        const toX = (toCol + 0.5) * cellWidth;
        const fromY = (fromRow + 0.5) * (100 / Math.ceil(levels.length / columns));
        const toY = (toRow + 0.5) * (100 / Math.ceil(levels.length / columns));

        return (
          <motion.line
            key={idx}
            x1={`${fromX}%`}
            y1={`${fromY}%`}
            x2={`${toX}%`}
            y2={`${toY}%`}
            stroke={conn.completed ? 'url(#line-gradient-active)' : 'url(#line-gradient-inactive)'}
            strokeWidth={conn.completed ? 3 : 2}
            strokeLinecap="round"
            strokeDasharray={conn.completed ? '0' : '8 4'}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          />
        );
      })}
    </svg>
  );
};

export const WorldMap: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentRegion, setCurrentRegion, getLevelProgress, isLevelUnlocked } = useGameStore();
  const { player, isLoading } = usePlayerStore();
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);

  // 初始化音效
  useEffect(() => {
    audioManager.init();
  }, []);

  // 如果沒有玩家資料且不在載入中，導向建立角色頁面
  useEffect(() => {
    if (!isLoading && !player) {
      navigate('/create');
    }
  }, [isLoading, player, navigate]);

  // 載入中或無玩家時顯示載入畫面
  if (isLoading || !player) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>載入中...</span>
        </div>
      </div>
    );
  }

  // 根據當前區域取得關卡
  const getRegionLevels = (region: string): Level[] => {
    // 統一使用新格式的區域名稱
    const normalizedRegion = region === 'forest' ? 'logic-forest' :
                             region === 'temple' ? 'js-temple' :
                             region === 'castle' ? 'python-castle' : region;
    return allLevels.filter(l => l.region === normalizedRegion);
  };

  // 將當前區域標準化為 MapRegion
  const normalizeRegion = (region: string): MapRegion => {
    if (region === 'forest' || region === 'logic-forest') return 'logic-forest';
    if (region === 'temple' || region === 'js-temple') return 'js-temple';
    if (region === 'castle' || region === 'python-castle') return 'python-castle';
    return 'logic-forest';
  };

  const mapRegion = normalizeRegion(currentRegion);
  const regionLevels = getRegionLevels(currentRegion);
  const config = REGION_CONFIG[mapRegion];

  // 計算總進度
  const totalProgress = useMemo(() => {
    const total = allLevels.length;
    const completed = allLevels.filter(l => getLevelProgress(l.id)?.completed).length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [allLevels, getLevelProgress]);

  const handleLevelClick = (level: Level) => {
    if (isLevelUnlocked(level, regionLevels)) {
      audioManager.play('click');
      setSelectedLevel(level);
    }
  };

  const handleStartLevel = () => {
    if (selectedLevel) {
      audioManager.play('click');
      navigate(`/level/${selectedLevel.region}/${selectedLevel.id}`);
    }
  };

  // 響應式列數
  const columns = typeof window !== 'undefined' && window.innerWidth >= 768 ? 5 : 3;

  return (
    <div className="min-h-screen p-4 pb-24">
      {/* 頂部狀態列 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.1 }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg cursor-pointer"
            onClick={() => navigate('/character')}
          >
            {player?.avatar?.gender === 'male' ? '🧙‍♂️' : player?.avatar?.gender === 'female' ? '🧙‍♀️' : '🧙'}
          </motion.div>
          <div>
            <p className="font-bold text-white">{player?.name || '冒險者'}</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-indigo-400">Lv.{player?.level || 1}</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{totalProgress}% 完成</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-1 px-3 py-1.5 bg-yellow-500/20 rounded-full cursor-pointer"
            onClick={() => navigate('/shop')}
          >
            <span>💰</span>
            <span className="text-yellow-400 font-bold">{player?.coins || 0}</span>
          </motion.div>
        </div>
      </div>

      {/* 區域選擇卡片 */}
      <div className="space-y-2 mb-6">
        {(Object.keys(REGION_CONFIG) as MapRegion[]).map((region) => (
          <RegionProgressCard
            key={region}
            region={region}
            levels={getRegionLevels(region)}
            getLevelProgress={getLevelProgress}
            isActive={region === mapRegion}
            onClick={() => setCurrentRegion(region as any)}
          />
        ))}
      </div>

      {/* 地圖區域 */}
      <motion.div 
        key={mapRegion}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-3xl p-6 bg-gradient-to-br ${config.bgClass} border border-white/10 min-h-[400px] overflow-hidden`}
      >
        {/* 裝飾性背景元素 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/5"
              style={{
                width: Math.random() * 100 + 50,
                height: Math.random() * 100 + 50,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: i * 0.5,
              }}
            />
          ))}
        </div>

        <h2 className="relative text-2xl font-bold text-white mb-6 flex items-center gap-2 z-10">
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {config.icon}
          </motion.span>
          {config.name}
        </h2>

        {/* 關卡連線 */}
        <div className="relative">
          <LevelConnections
            levels={regionLevels}
            getLevelProgress={getLevelProgress}
            isLevelUnlocked={isLevelUnlocked}
            columns={columns}
          />

          {/* 關卡節點 */}
          <div className="relative grid grid-cols-3 md:grid-cols-5 gap-4 z-10">
            {regionLevels.map((level, index) => {
              const progress = getLevelProgress(level.id);
              const unlocked = isLevelUnlocked(level, regionLevels);
              const isSelected = selectedLevel?.id === level.id;

              return (
                <motion.button
                  key={level.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03, type: 'spring' }}
                  onClick={() => handleLevelClick(level)}
                  disabled={!unlocked}
                  whileHover={unlocked ? { scale: 1.08, y: -4 } : {}}
                  whileTap={unlocked ? { scale: 0.95 } : {}}
                  className={`
                    relative p-4 rounded-2xl transition-all
                    ${unlocked
                      ? isSelected
                        ? 'bg-white/30 border-2 border-white shadow-xl'
                        : 'bg-white/10 border border-white/20 hover:bg-white/20 hover:shadow-lg'
                      : 'bg-black/30 border border-white/5 opacity-50 cursor-not-allowed'
                    }
                  `}
                >
                  {/* 關卡編號 */}
                  <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center text-xs text-slate-400">
                    {index + 1}
                  </div>

                  {/* 關卡圖示 */}
                  <motion.div 
                    className="text-3xl mb-2"
                    animate={unlocked && !progress?.completed ? { y: [0, -3, 0] } : {}}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {!unlocked ? '🔒' : level.isBoss ? '👹' : progress?.completed ? '✅' : '⭐'}
                  </motion.div>

                  {/* 關卡名稱 */}
                  <p className="text-sm font-medium text-white truncate">{level.title || level.name}</p>

                  {/* 星星評分 */}
                  {progress?.completed && (
                    <motion.div 
                      className="mt-1 flex justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      <StarRating rating={progress.stars} size="sm" animated={false} />
                    </motion.div>
                  )}

                  {/* BOSS 標記 */}
                  {level.isBoss && unlocked && (
                    <motion.span 
                      className="absolute -top-2 -right-2 px-2 py-0.5 bg-gradient-to-r from-red-500 to-orange-500 text-xs text-white rounded-full shadow-lg"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      BOSS
                    </motion.span>
                  )}

                  {/* 選中光環 */}
                  {isSelected && (
                    <motion.div
                      className="absolute inset-0 rounded-2xl border-2 border-white"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* 選中關卡詳情 */}
      {selectedLevel && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
        >
          <Card className="p-4 bg-slate-900/95 backdrop-blur-xl border-white/20">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{selectedLevel.isBoss ? '👹' : '⭐'}</span>
                  <h3 className="text-lg font-bold text-white">{selectedLevel.title || selectedLevel.name}</h3>
                </div>
                <p className="text-sm text-slate-400 mt-1">{selectedLevel.description}</p>
              </div>
              <button
                onClick={() => setSelectedLevel(null)}
                className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
              >
                <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 概念標籤 */}
            {selectedLevel.concepts && selectedLevel.concepts.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {selectedLevel.concepts.slice(0, 3).map((concept, i) => (
                  <span key={i} className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs rounded-full">
                    {concept}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-slate-300 mb-4">
              <span className="flex items-center gap-1">
                <span>🎯</span>
                <span className="font-medium">+{selectedLevel.xpReward} XP</span>
              </span>
              <span className="flex items-center gap-1">
                <span>💰</span>
                <span className="font-medium">+{selectedLevel.coinReward}</span>
              </span>
              <span className="flex items-center gap-1">
                <span>⚡</span>
                <span className="font-medium">難度 {selectedLevel.difficulty}/5</span>
              </span>
            </div>

            <motion.button
              onClick={handleStartLevel}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full py-3 bg-gradient-to-r ${config.gradient}
                       text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all`}
            >
              開始挑戰 ⚔️
            </motion.button>
          </Card>
        </motion.div>
      )}

      {/* 底部導航列 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-t border-white/10 safe-area-pb">
        <div className="flex justify-around py-3">
          {[
            { icon: '🗺️', label: t('nav.map'), path: '/map', active: true },
            { icon: '👤', label: t('nav.character'), path: '/character' },
            { icon: '🛒', label: t('nav.shop'), path: '/shop' },
            { icon: '🏆', label: t('nav.achievements'), path: '/achievements' },
            { icon: '⚙️', label: t('nav.settings'), path: '/settings' },
          ].map((item) => (
            <motion.button
              key={item.path}
              onClick={() => {
                audioManager.play('click');
                navigate(item.path);
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors
                ${item.active ? 'text-indigo-400' : 'text-slate-400 hover:text-white'}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs">{item.label}</span>
            </motion.button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default WorldMap;
