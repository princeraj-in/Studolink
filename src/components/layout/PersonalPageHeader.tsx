import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from '@phosphor-icons/react';

interface PersonalPageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  icon?: React.ComponentType<{ className?: string }>;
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
      className={`sticky top-16 z-30 border-b border-[#E5E7EB]/80 dark:border-[#232933]/80 bg-white/90 dark:bg-[#0E1116]/90 backdrop-blur-xl transition-colors ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleExit}
            aria-label={backLabel}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={18} weight="bold" />
          </button>

          {Icon && (
            <div className="hidden sm:flex w-8 h-8 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 text-[#0F766E] dark:text-[#2DD4BF] items-center justify-center shrink-0">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6] truncate">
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
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
};
