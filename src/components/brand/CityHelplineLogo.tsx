import React from 'react';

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
    xs: { icon: 'w-6 h-6', text: 'text-sm' },
    sm: { icon: 'w-8 h-8', text: 'text-base' },
    md: { icon: 'w-10 h-10', text: 'text-lg' },
    lg: { icon: 'w-14 h-14', text: 'text-2xl' },
    xl: { icon: 'w-20 h-20', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className={`relative ${currentSize.icon} shrink-0 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921]`}>
        <img
          src="/logo.png"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/logo.svg';
          }}
          alt="Studolink Logo"
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-display font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight ${currentSize.text} leading-none`}>
            Studo<span className="text-[#0F766E] dark:text-[#2DD4BF]">link</span>
          </span>
          <span className="text-[10px] text-[#64748B] dark:text-[#9CA3AF] font-medium tracking-wide mt-0.5">
            Your City. Your Student Ecosystem.
          </span>
        </div>
      )}
    </div>
  );
};

export const StudolinkLogo = CityHelplineLogo;
