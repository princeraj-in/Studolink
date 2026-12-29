import React from 'react';
import { cn } from '../../lib/utils';

interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  interactive?: boolean;
  overflowVisible?: boolean;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  className,
  glowColor: _glowColor,
  interactive = true,
  overflowVisible = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        'relative rounded-2xl border transition-all duration-150',
        overflowVisible ? 'overflow-visible' : 'overflow-hidden',
        'bg-white dark:bg-[#151921] border-[#E5E7EB] dark:border-[#232933]',
        interactive && 'hover:border-[#CBD5E1] dark:hover:border-[#323B49] hover:shadow-md dark:hover:shadow-none',
        className
      )}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
