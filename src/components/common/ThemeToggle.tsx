import { AnimatePresence, motion } from 'motion/react';
import { Sun, Moon } from '@phosphor-icons/react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap overflow-hidden',
        'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]',
        'dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1C222D]',
        showLabel ? 'px-3.5 py-2 text-xs font-medium border border-[#E5E7EB] dark:border-[#232933]' : 'h-9 w-9',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <Sun size={18} weight="duotone" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: 45, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: -45, scale: 0.7 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <Moon size={18} weight="duotone" />
          </motion.span>
        )}
      </AnimatePresence>
      {showLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </motion.button>
  );
}
