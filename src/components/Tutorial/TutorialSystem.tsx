/**
 * 教學系統
 * 提供新手引導、步驟式教學、錯誤提示等功能
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { TutorialStep } from './tutorialData';

// 教學對話框 Props
interface TutorialDialogProps {
  step: TutorialStep;
  currentIndex: number;
  totalSteps: number;
  onNext: () => void;
  onSkip: () => void;
  onClose: () => void;
}

/**
 * 教學對話框組件
 */
export function TutorialDialog({
  step,
  currentIndex,
  totalSteps,
  onNext,
  onSkip,
  onClose,
}: TutorialDialogProps) {
  const { t } = useTranslation();
  
  // 自動前進計時器
  useEffect(() => {
    if (step.nextCondition === 'auto' && step.autoAdvanceDelay) {
      const timer = setTimeout(onNext, step.autoAdvanceDelay);
      return () => clearTimeout(timer);
    }
  }, [step, onNext]);

  // 獲取吉祥物表情 emoji
  const getMascotEmoji = () => {
    switch (step.mascotMood) {
      case 'happy': return '😊';
      case 'thinking': return '🤔';
      case 'encouraging': return '💪';
      case 'celebrating': return '🎉';
      default: return '🤖';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ pointerEvents: 'auto' }}
    >
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* 對話框 - 深色主題 */}
      <motion.div
        className="relative bg-slate-800 border border-slate-600 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        layoutId="tutorial-dialog"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
      >
        {/* 頂部吉祥物區域 - 漸層背景 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center gap-3">
          <div className="text-4xl bg-white/20 rounded-full w-14 h-14 flex items-center justify-center">
            {getMascotEmoji()}
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold text-lg">{step.title}</h3>
            <div className="text-indigo-200 text-xs">
              {t('tutorial.step', '步驟')} {currentIndex + 1} / {totalSteps}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
            aria-label={t('tutorial.close', '關閉')}
          >
            ✕
          </button>
        </div>

        {/* 內容區域 - 淺色背景配深色文字 */}
        <div className="p-6 bg-slate-700">
          <p className="text-slate-100 leading-relaxed text-base">{step.content}</p>
        </div>

        {/* 按鈕區域 */}
        <div className="px-6 pb-6 pt-2 bg-slate-800 flex items-center justify-between">
          <button
            onClick={onSkip}
            className="text-slate-400 hover:text-slate-200 text-sm transition-colors"
          >
            {t('tutorial.skipAll', '跳過教學')}
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onNext}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50"
            >
              {currentIndex === totalSteps - 1 
                ? t('tutorial.complete', '完成') 
                : t('tutorial.next', '下一步 →')}
            </button>
          </div>
        </div>

        {/* 進度條 */}
        <div className="h-1.5 bg-slate-900">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

// 高亮覆蓋層組件
interface HighlightOverlayProps {
  targetSelector?: string;
  children?: React.ReactNode;
}

export function HighlightOverlay({ targetSelector, children }: HighlightOverlayProps) {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (targetSelector) {
      // 使用 requestAnimationFrame 延遲狀態更新
      const frame = requestAnimationFrame(() => {
        const element = document.querySelector(targetSelector);
        if (element) {
          setTargetRect(element.getBoundingClientRect());
        }
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [targetSelector]);

  if (!targetSelector || !targetRect) {
    return <>{children}</>;
  }

  return (
    <>
      {/* 半透明遮罩 - 提高 z-index */}
      <div className="fixed inset-0 z-[9998]">
        <svg className="w-full h-full">
          <defs>
            <mask id="highlight-mask">
              <rect width="100%" height="100%" fill="white" />
              <rect
                x={targetRect.left - 8}
                y={targetRect.top - 8}
                width={targetRect.width + 16}
                height={targetRect.height + 16}
                rx="8"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.6)"
            mask="url(#highlight-mask)"
          />
        </svg>
      </div>
      
      {/* 高亮邊框 - 提高 z-index */}
      <motion.div
        className="fixed z-[9998] border-4 border-indigo-400 rounded-xl pointer-events-none"
        style={{
          left: targetRect.left - 8,
          top: targetRect.top - 8,
          width: targetRect.width + 16,
          height: targetRect.height + 16,
        }}
        animate={{
          boxShadow: [
            '0 0 0 0 rgba(99, 102, 241, 0.6)',
            '0 0 0 10px rgba(99, 102, 241, 0)',
          ],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      
      {children}
    </>
  );
}

// 導出組件
export default TutorialDialog;
