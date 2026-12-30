import React from 'react';
import { BrandLogo } from './BrandLogo';

interface CityHelplineLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  glow?: boolean;
}

export const CityHelplineLogo: React.FC<CityHelplineLogoProps> = ({
  size = 'md',
  showText = false,
  className = '',
}) => {
  const sizeMap = {
    xs: { iconPx: 24, text: 'text-sm' },
    sm: { iconPx: 30, text: 'text-base' },
    md: { iconPx: 36, text: 'text-lg' },
    lg: { iconPx: 48, text: 'text-2xl' },
    xl: { iconPx: 64, text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandLogo size={currentSize.iconPx} className="shrink-0" />

      {showText && (
        <div className="flex flex-col">
          <span className={`font-display font-bold text-[#111827] dark:text-[#F3F4F6] tracking-tight ${currentSize.text} leading-none`}>
            Studo<span className="text-[#0F766E] dark:text-[#2DD4BF]">link</span>
          </span>
          <span className="text-[10px] text-[#4B5563] dark:text-[#9CA3AF] font-medium tracking-wide mt-0.5">
            Your City. Your Student Ecosystem.
          </span>
        </div>
      )}
    </div>
  );
};

export const StudolinkLogo = CityHelplineLogo;
