import React from 'react';
import { motion } from 'framer-motion';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'rarity';
type BadgeSize = 'sm' | 'md' | 'lg';
type RarityLevel = 'common' | 'rare' | 'epic' | 'legendary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  rarity?: RarityLevel;
  icon?: React.ReactNode;
  animated?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  danger: 'bg-red-500/20 text-red-300 border-red-500/30',
  info: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  rarity: '', // 由 rarity prop 決定
};

const rarityStyles: Record<RarityLevel, string> = {
  common: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  rare: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  epic: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  legendary: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
};

const rarityGlow: Record<RarityLevel, string> = {
  common: '',
  rare: 'shadow-sm shadow-blue-500/20',
  epic: 'shadow-md shadow-purple-500/30',
  legendary: 'shadow-lg shadow-amber-500/40',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

const rarityLabels: Record<RarityLevel, string> = {
  common: '普通',
  rare: '稀有',
  epic: '史詩',
  legendary: '傳說',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  rarity,
  icon,
  animated = false,
  className = '',
}) => {
  const isRarity = variant === 'rarity' && rarity;
  const baseStyles = 'inline-flex items-center gap-1.5 font-semibold rounded-full border transition-all';
  
  const colorStyles = isRarity 
    ? `${rarityStyles[rarity]} ${rarityGlow[rarity]}`
    : variantStyles[variant];

  const content = (
    <>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </>
  );

  if (animated && isRarity && (rarity === 'epic' || rarity === 'legendary')) {
    return (
      <motion.span
        animate={{
          boxShadow: rarity === 'legendary' 
            ? ['0 0 10px rgba(251, 191, 36, 0.3)', '0 0 20px rgba(251, 191, 36, 0.5)', '0 0 10px rgba(251, 191, 36, 0.3)']
            : ['0 0 8px rgba(168, 85, 247, 0.2)', '0 0 16px rgba(168, 85, 247, 0.4)', '0 0 8px rgba(168, 85, 247, 0.2)'],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className={`${baseStyles} ${colorStyles} ${sizeStyles[size]} ${className}`}
      >
        {content}
      </motion.span>
    );
  }

  return (
    <span className={`${baseStyles} ${colorStyles} ${sizeStyles[size]} ${className}`}>
      {content}
    </span>
  );
};

// 難度徽章
interface DifficultyBadgeProps {
  level: number;
  maxLevel?: number;
  size?: BadgeSize;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  level,
  maxLevel = 5,
  size = 'md',
}) => {
  const stars = Array.from({ length: maxLevel }, (_, i) => i < level);
  
  return (
    <span className={`inline-flex items-center gap-0.5 ${sizeStyles[size]}`}>
      {stars.map((filled, i) => (
        <span
          key={i}
          className={filled ? 'text-amber-400' : 'text-slate-600'}
        >
          ★
        </span>
      ))}
    </span>
  );
};

// 概念標籤
interface ConceptBadgeProps {
  concept: string;
  size?: BadgeSize;
}

export const ConceptBadge: React.FC<ConceptBadgeProps> = ({
  concept,
  size = 'sm',
}) => {
  return (
    <Badge variant="info" size={size} icon="📚">
      {concept}
    </Badge>
  );
};

// 稀有度標籤
interface RarityBadgeProps {
  rarity: RarityLevel;
  size?: BadgeSize;
  showLabel?: boolean;
  animated?: boolean;
}

export const RarityBadge: React.FC<RarityBadgeProps> = ({
  rarity,
  size = 'sm',
  showLabel = true,
  animated = true,
}) => {
  const icons: Record<RarityLevel, string> = {
    common: '⚪',
    rare: '🔵',
    epic: '🟣',
    legendary: '🟡',
  };

  return (
    <Badge variant="rarity" rarity={rarity} size={size} icon={icons[rarity]} animated={animated}>
      {showLabel ? rarityLabels[rarity] : null}
    </Badge>
  );
};

export default Badge;
