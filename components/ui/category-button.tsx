'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface CategoryButtonProps {
  id: string;
  name: string;
  count: number;
  icon: LucideIcon;
  isActive: boolean;
  onClick: (id: string) => void;
}

export function CategoryButton({ 
  id, 
  name, 
  count, 
  icon: Icon, 
  isActive, 
  onClick 
}: CategoryButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(id)}
      className={`group relative flex items-center px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 min-w-[180px] justify-center shadow-lg ${
        isActive
          ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-2xl shadow-primary/25 border-2 border-primary/20'
          : 'bg-white text-gray-700 hover:bg-gradient-to-r hover:from-primary/10 hover:to-secondary/10 hover:text-gray-900 border-2 border-gray-200 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10'
      }`}
    >
      {/* Effet de brillance pour le bouton actif */}
      {isActive && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-2xl"></div>
      )}
      
      <Icon className={`w-6 h-6 mr-3 transition-all duration-300 ${
        isActive 
          ? 'text-white drop-shadow-sm' 
          : 'text-gray-500 group-hover:text-primary group-hover:scale-110'
      }`} />
      
      <span className="relative z-10">
        {name}
      </span>
      
      <span className={`ml-3 px-2 py-1 rounded-full text-sm font-medium transition-all duration-300 ${
        isActive
          ? 'bg-white/20 text-white'
          : 'bg-gray-100 text-gray-600 group-hover:bg-primary/10 group-hover:text-primary'
      }`}>
        {count}
      </span>
    </motion.button>
  );
} 