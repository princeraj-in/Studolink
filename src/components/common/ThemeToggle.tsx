import { Sun, Moon } from '@phosphor-icons/react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Instant, zero-flicker theme toggle button.
 * Avoids AnimatePresence mode="wait" so the icon never disappears mid-click.
 */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap active:scale-95',
        'text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F2EE]',
        'dark:text-[#D1D5DB] dark:hover:text-[#FFFFFF] dark:hover:bg-[#1C222D]',
        showLabel ? 'px-3.5 py-2 text-xs font-medium border border-[#E5E7EB] dark:border-[#232933]' : 'h-9 w-9',
        className
      )}
    >
      {isDark ? (
        <Sun size={18} weight="duotone" className="text-[#FDE68A] shrink-0" />
      ) : (
        <Moon size={18} weight="duotone" className="text-[#4B5563] shrink-0" />
      )}
      {showLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
