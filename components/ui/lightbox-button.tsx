'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface LightboxButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  position?: 'close' | 'prev' | 'next';
  className?: string;
}

export function LightboxButton({ 
  icon: Icon, 
  onClick, 
  position = 'close',
  className = '' 
}: LightboxButtonProps) {
  const getHoverEffect = () => {
    switch (position) {
      case 'close':
        return { scale: 1.1, rotate: 90 };
      case 'prev':
        return { scale: 1.1, x: -2 };
      case 'next':
        return { scale: 1.1, x: 2 };
      default:
        return { scale: 1.1 };
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'close':
        return 'absolute top-4 right-4 z-10';
      case 'prev':
        return 'absolute left-4 top-1/2 -translate-y-1/2 z-10';
      case 'next':
        return 'absolute right-4 top-1/2 -translate-y-1/2 z-10';
      default:
        return '';
    }
  };

  return (
    <motion.button
      whileHover={getHoverEffect()}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className={`${getPositionClasses()} w-12 h-12 bg-white/95 hover:bg-white rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl shadow-black/20 backdrop-blur-sm border border-white/20 ${className}`}
    >
      <Icon className="w-7 h-7 text-gray-900" />
    </motion.button>
  );
} 