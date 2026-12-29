import React from 'react';
import { motion } from 'motion/react';
import { Check } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';

interface LiquidCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export const LiquidCheckbox: React.FC<LiquidCheckboxProps> = ({
  checked,
  onChange,
  label,
  className
}) => {
  return (
    <div
      className={cn('flex items-center gap-2.5 cursor-pointer group', className)}
      onClick={() => onChange(!checked)}
    >
      <div className="relative flex items-center justify-center w-5 h-5 rounded-md bg-white dark:bg-[#1C222D] border border-[#CBD5E1] dark:border-[#323B49] overflow-hidden transition-colors group-hover:border-[#0F766E] dark:group-hover:border-[#2DD4BF]">
        <motion.div
          initial={false}
          animate={{
            scale: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{ duration: 0.14 }}
          className="absolute inset-0 bg-[#0F766E] dark:bg-[#2DD4BF] flex items-center justify-center"
        >
          <Check weight="bold" className="w-3.5 h-3.5 text-white dark:text-[#0E1116]" />
        </motion.div>
      </div>
      {label && (
        <span className="text-sm text-[#475569] dark:text-[#9CA3AF] group-hover:text-[#0F172A] dark:group-hover:text-[#F3F4F6] transition-colors">
          {label}
        </span>
      )}
    </div>
  );
};
