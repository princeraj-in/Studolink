import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  monochrome?: boolean;
}

/**
 * Flat geometric Studolink brand mark.
 * Renders instantaneously inline with zero network delay or gradient flash.
 * Concept: Interlocking minimal student roof / open-book arch inside a rounded square.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  className = '',
  monochrome = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="32"
        height="32"
        rx="8"
        className={
          monochrome
            ? 'fill-[#111827] dark:fill-[#F3F4F6]'
            : 'fill-[#0F766E] dark:fill-[#2DD4BF]'
        }
      />
      {/* Crisp geometric arch + linked node representing housing & student network */}
      <path
        d="M8.5 21.5V15.2C8.5 11.4997 11.4997 8.5 15.2 8.5H16.8C20.5003 8.5 23.5 11.4997 23.5 15.2V21.5"
        className={
          monochrome
            ? 'stroke-white dark:stroke-[#0E1116]'
            : 'stroke-white dark:stroke-[#0E1116]'
        }
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M12.5 21.5V16.2C12.5 14.267 14.067 12.7 16 12.7C17.933 12.7 19.5 14.267 19.5 16.2V21.5"
        className={
          monochrome
            ? 'stroke-white/75 dark:stroke-[#0E1116]/75'
            : 'stroke-white/80 dark:stroke-[#0E1116]/80'
        }
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <line
        x1="7.5"
        y1="23.5"
        x2="24.5"
        y2="23.5"
        className={
          monochrome
            ? 'stroke-white dark:stroke-[#0E1116]'
            : 'stroke-white dark:stroke-[#0E1116]'
        }
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
};
