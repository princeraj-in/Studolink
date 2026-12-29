import { Sun, Moon } from 'lucide-react';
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
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg border transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap',
        'border-[#E5E7EB] bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]',
        'dark:border-[#232933] dark:bg-[#151921] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1C222D]',
        showLabel ? 'px-3 py-2 text-xs font-medium' : 'h-9 w-9',
        className
      )}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {showLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
