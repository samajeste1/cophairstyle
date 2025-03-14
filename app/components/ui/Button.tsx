'use client';

import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'black';
}

export default function Button({ 
  children, 
  isLoading, 
  variant = 'primary',
  className = '', 
  ...props 
}: ButtonProps) {
  const baseStyles = "relative px-4 py-2 rounded-lg transition-all";
  const variantStyles = {
    primary: 'bg-primary text-white hover:bg-primary/90',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    black: 'bg-black text-white hover:bg-gray-800'
  }[variant];

  return (
    <button
      className={`
        ${baseStyles}
        ${variantStyles}
        ${isLoading ? 'cursor-not-allowed opacity-70' : ''}
        ${className}
      `}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : children}
    </button>
  );
} 