import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui';
import { usePlayerStore } from '@/stores';

// 預先生成粒子位置
const generateParticles = (count: number) =>
  Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: (i * 37 + 13) % 100,
    top: (i * 53 + 7) % 100,
    duration: 3 + (i % 3),
    delay: (i % 5) * 0.4,
  }));

export const Home: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { player, isLoading } = usePlayerStore();

  // 使用 useMemo 快取粒子資料
  const particles = useMemo(() => generateParticles(20), []);

  const handleStart = () => {
    if (player) {
      navigate('/map');
    } else {
      navigate('/create');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* 背景動畫效果 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* 浮動粒子 */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute w-2 h-2 bg-indigo-500/30 rounded-full"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      {/* Logo 和標題 */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-12 relative z-10"
      >
        <motion.div
          animate={{
            rotate: [0, 5, -5, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="text-8xl mb-6"
        >
          🏰
        </motion.div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 font-['Nunito']">
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {t('app.title')}
          </span>
        </h1>
        
        <p className="text-xl text-slate-300 max-w-md mx-auto">
          {t('app.subtitle')}
        </p>
      </motion.div>

      {/* 主要按鈕 */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="flex flex-col gap-4 items-center relative z-10"
      >
        {isLoading ? (
          <div className="flex items-center gap-2 text-slate-400">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span>{t('app.loading')}</span>
          </div>
        ) : (
          <>
            <Button
              variant="primary"
              size="lg"
              onClick={handleStart}
              rightIcon={<span className="text-xl">⚔️</span>}
            >
              {player ? t('home.continueJourney') : t('home.startAdventure')}
            </Button>

            {player && (
              <div className="text-center mt-4">
                <p className="text-slate-400 text-sm">
                  歡迎回來，<span className="text-white font-medium">{player.name}</span>
                </p>
                <p className="text-slate-500 text-xs">
                  Level {player.level} • {player.coins} 💰
                </p>
              </div>
            )}
          </>
        )}
      </motion.div>

      {/* 特色說明 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl relative z-10"
      >
        {[
          { icon: '🌲', title: '邏輯森林', desc: '學習程式設計基礎' },
          { icon: '🏛️', title: 'JavaScript 神殿', desc: '掌握網頁互動' },
          { icon: '🏰', title: 'Python 城堡', desc: '探索 Python 世界' },
        ].map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + index * 0.1 }}
            className="glass p-6 text-center"
          >
            <div className="text-4xl mb-3">{feature.icon}</div>
            <h3 className="text-lg font-semibold text-white mb-1">{feature.title}</h3>
            <p className="text-sm text-slate-400">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* 底部資訊 */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-4 text-center text-slate-500 text-sm"
      >
        <p>🎮 適合 8-18 歲學習程式設計</p>
      </motion.footer>
    </div>
  );
};

export default Home;
