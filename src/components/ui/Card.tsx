import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'glass' | 'solid' | 'outline' | 'glow-rare' | 'glow-epic' | 'glow-legendary';
  hover?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'glass',
  hover = false,
  onClick,
}) => {
  const baseStyles = 'rounded-2xl p-6';
  
  const variantStyles = {
    glass: 'bg-white/10 backdrop-blur-lg border border-white/20',
    solid: 'bg-slate-800 border border-slate-700',
    outline: 'bg-transparent border-2 border-white/30',
    'glow-rare': 'bg-blue-500/10 backdrop-blur-lg border border-blue-400/50 shadow-lg shadow-blue-500/20',
    'glow-epic': 'bg-purple-500/10 backdrop-blur-lg border border-purple-400/50 shadow-lg shadow-purple-500/30 animate-pulse',
    'glow-legendary': 'bg-amber-500/10 backdrop-blur-lg border border-amber-400/50 shadow-xl shadow-amber-500/40',
  };

  const hoverStyles = hover
    ? 'cursor-pointer transition-all duration-300 hover:bg-white/15 hover:scale-[1.02]'
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${baseStyles} ${variantStyles[variant]} ${hoverStyles} ${className}`}
      onClick={onClick}
      whileHover={hover ? { y: -4 } : undefined}
      whileTap={hover ? { scale: 0.98 } : undefined}
    >
      {children}
    </motion.div>
  );
};

// 標題卡片
interface CardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, subtitle, icon }) => (
  <div className="flex items-center gap-3 mb-4">
    {icon && <div className="text-2xl">{icon}</div>}
    <div>
      <h3 className="text-xl font-bold text-white">{title}</h3>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
    </div>
  </div>
);

// 內容區
export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={className}>{children}</div>;

// 底部區
export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={`mt-4 pt-4 border-t border-white/10 ${className}`}>{children}</div>;
