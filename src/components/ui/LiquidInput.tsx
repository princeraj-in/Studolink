import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { Eye, EyeSlash } from '@phosphor-icons/react';

interface LiquidInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
  glowColor?: string;
}

export const LiquidInput = React.forwardRef<HTMLInputElement, LiquidInputProps>(
  ({ className, icon, error, type, glowColor: _glowColor, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className="relative w-full">
        <div className="relative">
          {icon && (
            <div
              className={cn(
                'absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors duration-150',
                error ? 'text-red-500' : 'text-[#64748B] dark:text-[#6B7280]'
              )}
            >
              {icon}
            </div>
          )}

          <input
            ref={ref}
            type={inputType}
            className={cn(
              'w-full rounded-xl py-2.5 text-sm outline-none transition-colors duration-150 border',
              'bg-white text-[#0F172A] placeholder:text-[#94A3B8] border-[#E5E7EB]',
              'focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15',
              'dark:bg-[#151921] dark:text-[#F3F4F6] dark:placeholder:text-[#6B7280] dark:border-[#232933]',
              'dark:focus:border-[#2DD4BF] dark:focus:ring-[#2DD4BF]/20',
              icon ? 'pl-10' : 'pl-3.5',
              isPassword ? 'pr-11' : 'pr-3.5',
              error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500/60',
              className
            )}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#64748B] hover:text-[#0F172A] dark:text-[#6B7280] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeSlash weight="duotone" className="h-4 w-4" /> : <Eye weight="duotone" className="h-4 w-4" />}
            </button>
          )}
        </div>

        {error && (
          <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

LiquidInput.displayName = 'LiquidInput';
