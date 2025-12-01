import React from 'react';
import { motion } from 'framer-motion';

interface StarRatingProps {
  rating: number; // 0-3
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-4xl',
};

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxRating = 3,
  size = 'md',
  animated = true,
  className = '',
}) => {
  return (
    <div className={`flex gap-1 ${className}`}>
      {Array.from({ length: maxRating }).map((_, index) => {
        const isFilled = index < rating;
        
        return (
          <motion.span
            key={index}
            initial={animated ? { scale: 0, rotate: -180 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              delay: animated ? index * 0.15 : 0,
              type: 'spring',
              stiffness: 300,
              damping: 15,
            }}
            className={`
              ${sizeStyles[size]}
              ${isFilled ? 'star' : 'star-empty'}
              transition-transform
            `}
          >
            ⭐
          </motion.span>
        );
      })}
    </div>
  );
};
