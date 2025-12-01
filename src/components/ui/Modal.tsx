import React, { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  footer?: React.ReactNode;
  celebration?: boolean; // 是否顯示慶祝特效
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

// 彩紙顏色
const CONFETTI_COLORS = [
  '#f472b6', // 粉紅
  '#fbbf24', // 金黃
  '#4ade80', // 綠色
  '#60a5fa', // 藍色
  '#a78bfa', // 紫色
  '#fb923c', // 橙色
  '#f87171', // 紅色
  '#22d3ee', // 青色
];

// 彩紙組件
const Confetti: React.FC<{ delay: number; left: number }> = ({ delay, left }) => {
  const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const size = Math.random() * 8 + 6;
  const rotationEnd = Math.random() * 720 - 360;
  const xOffset = Math.random() * 100 - 50;
  
  return (
    <motion.div
      initial={{ 
        y: -20, 
        x: 0,
        rotate: 0, 
        opacity: 1,
        scale: 0,
      }}
      animate={{ 
        y: 400, 
        x: xOffset,
        rotate: rotationEnd, 
        opacity: [1, 1, 0],
        scale: [0, 1, 0.8],
      }}
      transition={{ 
        duration: 2.5 + Math.random(), 
        delay: delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      style={{
        position: 'absolute',
        left: `${left}%`,
        top: '-10px',
        width: size,
        height: size * 1.5,
        backgroundColor: color,
        borderRadius: Math.random() > 0.5 ? '50%' : '2px',
        pointerEvents: 'none',
      }}
    />
  );
};

// 星星閃爍組件
const Sparkle: React.FC<{ delay: number; left: number; top: number }> = ({ delay, left, top }) => {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: [0, 1.5, 0],
        opacity: [0, 1, 0],
        rotate: [0, 180],
      }}
      transition={{ 
        duration: 0.8, 
        delay: delay,
        ease: 'easeOut',
      }}
      style={{
        position: 'absolute',
        left: `${left}%`,
        top: `${top}%`,
        pointerEvents: 'none',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#fbbf24">
        <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
      </svg>
    </motion.div>
  );
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  footer,
  celebration = false,
}) => {
  const [confettiPieces, setConfettiPieces] = useState<Array<{ id: number; delay: number; left: number }>>([]);
  const [sparkles, setSparkles] = useState<Array<{ id: number; delay: number; left: number; top: number }>>([]);

  // 生成彩紙
  useEffect(() => {
    if (isOpen && celebration) {
      const pieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        delay: Math.random() * 0.5,
        left: Math.random() * 100,
      }));
      setConfettiPieces(pieces);

      const stars = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        delay: i * 0.1,
        left: 10 + Math.random() * 80,
        top: 10 + Math.random() * 30,
      }));
      setSparkles(stars);
    } else {
      setConfettiPieces([]);
      setSparkles([]);
    }
  }, [isOpen, celebration]);

  // ESC 鍵關閉
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleKeyDown]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeOnOverlayClick ? onClose : undefined}
          />

          {/* 彩紙容器 */}
          {celebration && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {confettiPieces.map((piece) => (
                <Confetti key={piece.id} delay={piece.delay} left={piece.left} />
              ))}
            </div>
          )}

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`
              relative w-full ${sizeStyles[size]}
              bg-slate-900/95 backdrop-blur-xl
              border border-white/20 rounded-2xl
              shadow-2xl shadow-black/50
              overflow-hidden
            `}
          >
            {/* 星星閃爍 */}
            {celebration && sparkles.map((sparkle) => (
              <Sparkle 
                key={sparkle.id} 
                delay={sparkle.delay} 
                left={sparkle.left} 
                top={sparkle.top} 
              />
            ))}

            {/* 慶祝光暈效果 */}
            {celebration && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 1.5, repeat: 2 }}
                className="absolute inset-0 bg-gradient-to-b from-yellow-500/20 via-transparent to-transparent pointer-events-none"
              />
            )}

            {/* Header */}
            {(title || showCloseButton) && (
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                {title && (
                  <motion.h2 
                    className="text-xl font-bold text-white"
                    initial={celebration ? { scale: 0.8 } : {}}
                    animate={celebration ? { scale: [0.8, 1.1, 1] } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    {title}
                  </motion.h2>
                )}
                {showCloseButton && (
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="關閉"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-slate-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="p-6">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="flex justify-end gap-3 p-6 border-t border-white/10">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// 確認對話框
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger';
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = '確認',
  cancelText = '取消',
  variant = 'primary',
  isLoading = false,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <p className="text-slate-300">{message}</p>
    </Modal>
  );
};

// 成功彈窗
interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  stars?: number;
  xpReward?: number;
  coinReward?: number;
  onContinue?: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  onClose,
  title = '🎉 恭喜過關！',
  message,
  stars = 3,
  xpReward = 0,
  coinReward = 0,
  onContinue,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      celebration={true}
      showCloseButton={false}
    >
      <div className="text-center space-y-4">
        {/* 星星評分 */}
        <motion.div 
          className="flex justify-center gap-2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
        >
          {[1, 2, 3].map((i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 300 }}
              className={`text-4xl ${i <= stars ? '' : 'opacity-30 grayscale'}`}
            >
              ⭐
            </motion.span>
          ))}
        </motion.div>

        {message && <p className="text-slate-300">{message}</p>}

        {/* 獎勵顯示 */}
        <motion.div 
          className="flex justify-center gap-6 py-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {xpReward > 0 && (
            <div className="flex items-center gap-1 text-indigo-400">
              <span>🎯</span>
              <span className="font-bold">+{xpReward} XP</span>
            </div>
          )}
          {coinReward > 0 && (
            <div className="flex items-center gap-1 text-yellow-400">
              <span>💰</span>
              <span className="font-bold">+{coinReward}</span>
            </div>
          )}
        </motion.div>

        {/* 按鈕 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex gap-3 justify-center pt-2"
        >
          <Button variant="ghost" onClick={onClose}>
            返回地圖
          </Button>
          {onContinue && (
            <Button variant="primary" onClick={onContinue}>
              下一關 →
            </Button>
          )}
        </motion.div>
      </div>
    </Modal>
  );
};
