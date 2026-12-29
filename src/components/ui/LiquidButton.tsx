import React from 'react';
import { cn } from '../../lib/utils';

interface LiquidButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  glowColor?: string;
  children: React.ReactNode;
  isLoading?: boolean;
}

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  variant = 'primary',
  glowColor: _glowColor,
  children,
  className,
  isLoading,
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-[#0F766E] hover:bg-[#0D655E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] dark:border-[#2DD4BF] dark:text-[#0E1116]';
      case 'secondary':
        return 'bg-[#F1F5F9] hover:bg-[#E2E8F0] border-[#E5E7EB] text-[#0F172A] dark:bg-[#1C222D] dark:hover:bg-[#252D3B] dark:border-[#232933] dark:text-[#F3F4F6]';
      case 'danger':
        return 'bg-red-50 hover:bg-red-100 border-red-200 text-red-700 dark:bg-red-500/15 dark:hover:bg-red-500/25 dark:border-red-500/30 dark:text-red-400';
      case 'ghost':
        return 'bg-transparent border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1C222D]';
      default:
        return 'bg-[#F1F5F9] border-[#E5E7EB] text-[#0F172A] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#F3F4F6]';
    }
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold border transition-colors duration-150 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0',
        getVariantStyles(),
        className
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      <span className="flex items-center justify-center gap-2">
        {isLoading && (
          <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
        )}
        {children}
      </span>
    </button>
  );
};
