import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X, LucideIcon } from 'lucide-react';

interface PersonalPageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  icon?: LucideIcon;
  iconColor?: string;
  exitUrl?: string;
  backLabel?: string;
  onClose?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export const PersonalPageHeader: React.FC<PersonalPageHeaderProps> = ({
  title,
  subtitle,
  icon: Icon,
  exitUrl = '/',
  backLabel = 'Back',
  onClose,
  rightAction,
  className = '',
}) => {
  const navigate = useNavigate();

  const handleExit = () => {
    if (onClose) {
      onClose();
      return;
    }
    if (exitUrl && exitUrl !== '/') {
      navigate(exitUrl);
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(exitUrl || '/');
    }
  };

  return (
    <div
      className={`sticky top-16 z-30 border-b border-[#E5E7EB] dark:border-[#232933] bg-white/95 dark:bg-[#0E1116]/95 backdrop-blur-md transition-colors ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleExit}
            aria-label="Go back"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#151921] text-xs font-medium text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>

          {Icon && (
            <div className="hidden sm:flex w-8 h-8 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate max-w-xs sm:max-w-md md:max-w-xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightAction}
          <button
            type="button"
            onClick={handleExit}
            aria-label="Close"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E5E7EB] dark:border-[#232933] text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
