import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number;
  max: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'xp' | 'health';
  animated?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
};

const variantStyles = {
  primary: 'bg-gradient-to-r from-indigo-500 to-purple-500',
  xp: 'bg-gradient-to-r from-amber-400 to-yellow-500',
  health: 'bg-gradient-to-r from-green-400 to-emerald-500',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  showLabel = false,
  size = 'md',
  variant = 'primary',
  animated = true,
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-sm mb-1">
          <span className="text-slate-400">進度</span>
          <span className="text-white font-medium">
            {value} / {max}
          </span>
        </div>
      )}
      <div
        className={`
          w-full bg-slate-700/50 rounded-full overflow-hidden
          ${sizeStyles[size]}
        `}
      >
        <motion.div
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={`
            h-full rounded-full
            ${variantStyles[variant]}
          `}
        />
      </div>
    </div>
  );
};
