import React from 'react';
import { Languages, Check } from 'lucide-react';
import { useLanguage, LANGUAGE_OPTIONS } from '../../contexts/LanguageContext';

interface LanguageSelectorProps {
  variant?: 'pills' | 'dropdown' | 'compact' | 'banner';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'pills',
  className = '',
}) => {
  const { language, setLanguage } = useLanguage();

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D] p-0.5 text-xs ${className}`}>
        <Languages className="w-3.5 h-3.5 text-[#64748B] dark:text-[#9CA3AF] ml-1.5 shrink-0" />
        {LANGUAGE_OPTIONS.map((opt) => {
          const isActive = language === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLanguage(opt.id)}
              className={`px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs font-semibold'
                  : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
              }`}
              title={`Switch to ${opt.label}`}
            >
              {opt.shortLabel}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div className={`rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 ${className}`}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]">
            <Languages className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              Read in your preferred language
            </h4>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
              Hindi, Hinglish, or English guidelines
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#1C222D] p-1 rounded-lg border border-[#E5E7EB] dark:border-[#232933] w-full sm:w-auto justify-center">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLanguage(opt.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs font-semibold'
                    : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {isActive && <Check className="w-3 h-3" />}
                <span>{opt.nativeName}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] rounded-lg p-1 ${className}`}>
      <span className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] px-2 hidden sm:flex items-center gap-1">
        <Languages className="w-3.5 h-3.5" />
        <span>Language</span>
      </span>
      {LANGUAGE_OPTIONS.map((opt) => {
        const isActive = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLanguage(opt.id)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer ${
              isActive
                ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs font-semibold'
                : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
            }`}
          >
            {isActive && <Check className="w-3 h-3" />}
            {opt.nativeName}
          </button>
        );
      })}
    </div>
  );
};
