'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface PremiumButtonProps {
  variant?: 'primary' | 'outline';
  icon?: LucideIcon;
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  size?: 'default' | 'lg';
}

export function PremiumButton({ 
  variant = 'primary', 
  icon: Icon,
  children, 
  onClick,
  href,
  className = '',
  size = 'default'
}: PremiumButtonProps) {
  const baseClasses = size === 'lg' 
    ? 'text-lg px-8 py-4 rounded-2xl' 
    : 'px-6 py-3 rounded-xl';

  const variantClasses = variant === 'primary'
    ? `btn-gold ${baseClasses} shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300`
    : `btn-gold-outline ${baseClasses} border-2 border-primary/30 text-primary hover:bg-primary hover:text-white shadow-lg hover:shadow-xl transition-all duration-300`;

  const content = (
    <>
      {Icon && <Icon className="w-12 h-6 mr-2" />}
      {children}
    </>
  );

  if (href) {
    return (
      <motion.div
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button asChild className={`${variantClasses} ${className}`}>
          <a href={href}>
            {content}
          </a>
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      <Button 
        onClick={onClick}
        className={`${variantClasses} ${className}`}
      >
        {content}
      </Button>
    </motion.div>
  );
} 