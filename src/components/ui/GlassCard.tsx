import React from 'react';
import { cn } from '../../lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glowColor?: string;
  intensity?: 'low' | 'medium' | 'high';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  glowColor: _glowColor,
  intensity = 'medium',
  ...props
}) => {
  const getVariantStyles = () => {
    switch (intensity) {
      case 'low':
        return 'bg-white dark:bg-[#151921] border-[#E5E7EB] dark:border-[#232933]';
      case 'high':
        return 'bg-white dark:bg-[#151921] border-[#CBD5E1] dark:border-[#323B49] shadow-sm dark:shadow-none';
      case 'medium':
      default:
        return 'bg-white dark:bg-[#151921] border-[#E5E7EB] dark:border-[#232933] shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none';
    }
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border transition-colors duration-150',
        getVariantStyles(),
        className
      )}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
