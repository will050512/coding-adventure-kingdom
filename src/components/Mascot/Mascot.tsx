/**
 * 吉祥物助教「愛米」
 * 可愛的 AI 小精靈，陪伴玩家學習程式設計
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, type Transition, type Easing } from 'framer-motion';
import type { MascotMood } from '@/types';
import { MOOD_EMOJIS, MOOD_COLORS } from './mascotData';

// 愛米的動畫變體（修正類型）
const BOUNCE_VARIANTS = {
  idle: {
    y: [0, -5, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut' as Easing,
    } as Transition,
  },
  excited: {
    y: [0, -10, 0],
    scale: [1, 1.1, 1],
    transition: {
      duration: 0.5,
      repeat: 2,
    } as Transition,
  },
  thinking: {
    rotate: [-5, 5, -5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut' as Easing,
    } as Transition,
  },
};

// Props
interface MascotProps {
  mood?: MascotMood;
  message?: string;
  onMessageClose?: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'fixed-center';
  size?: 'small' | 'medium' | 'large';
  showBubble?: boolean;
  interactive?: boolean;
  onClick?: () => void;
}

/**
 * 愛米吉祥物組件
 */
export function Mascot({
  mood = 'happy',
  message,
  onMessageClose,
  position = 'bottom-right',
  size = 'medium',
  showBubble = true,
  interactive = true,
  onClick,
}: MascotProps) {
  const [currentMood, setCurrentMood] = useState<MascotMood>(mood);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showMessage, setShowMessage] = useState(!!message);

  // 同步外部 mood 變化
  useEffect(() => {
    setCurrentMood(mood);
  }, [mood]);

  // 同步外部 message 變化
  useEffect(() => {
    setShowMessage(!!message);
  }, [message]);

  // 取得尺寸樣式
  const getSizeClasses = () => {
    switch (size) {
      case 'small': return 'w-12 h-12 text-2xl';
      case 'large': return 'w-24 h-24 text-5xl';
      default: return 'w-16 h-16 text-3xl';
    }
  };

  // 取得位置樣式
  const getPositionClasses = () => {
    switch (position) {
      case 'bottom-left': return 'fixed bottom-4 left-4';
      case 'fixed-center': return 'fixed bottom-1/2 right-4 translate-y-1/2';
      default: return 'fixed bottom-4 right-4';
    }
  };

  // 處理點擊
  const handleClick = useCallback(() => {
    if (!interactive) return;
    
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 500);
    
    onClick?.();
  }, [interactive, onClick]);

  // 關閉訊息
  const handleCloseMessage = useCallback(() => {
    setShowMessage(false);
    onMessageClose?.();
  }, [onMessageClose]);

  return (
    <div className={`z-50 ${getPositionClasses()}`}>
      {/* 對話氣泡 */}
      <AnimatePresence>
        {showMessage && showBubble && message && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="absolute bottom-full mb-3 right-0 w-64 min-w-[200px]"
          >
            <div className="bg-slate-800 border border-slate-600 rounded-2xl shadow-2xl p-4 relative">
              {/* 氣泡尾巴 */}
              <div className="absolute -bottom-2 right-6 w-4 h-4 bg-slate-800 border-r border-b border-slate-600 transform rotate-45" />
              
              {/* 訊息內容 */}
              <p className="text-slate-100 text-sm leading-relaxed whitespace-normal">{message}</p>
              
              {/* 關閉按鈕 */}
              <button
                onClick={handleCloseMessage}
                className="absolute -top-2 -right-2 w-6 h-6 bg-slate-700 border border-slate-500 rounded-full text-slate-300 hover:text-white hover:bg-slate-600 transition-colors flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 愛米本體 */}
      <motion.button
        className={`
          ${getSizeClasses()}
          rounded-full
          bg-gradient-to-br ${MOOD_COLORS[currentMood]}
          shadow-lg
          flex items-center justify-center
          ${interactive ? 'cursor-pointer hover:shadow-xl' : 'cursor-default'}
          transition-shadow
        `}
        onClick={handleClick}
        variants={BOUNCE_VARIANTS}
        animate={isAnimating ? 'excited' : currentMood === 'thinking' ? 'thinking' : 'idle'}
        whileHover={interactive ? { scale: 1.1 } : undefined}
        whileTap={interactive ? { scale: 0.95 } : undefined}
      >
        <span role="img" aria-label={`愛米 - ${currentMood}`}>
          {MOOD_EMOJIS[currentMood]}
        </span>
      </motion.button>

      {/* 名字標籤 */}
      {size !== 'small' && (
        <motion.div
          className="text-center mt-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <span className="text-xs text-white/80 font-medium">愛米</span>
        </motion.div>
      )}
    </div>
  );
}

export default Mascot;
