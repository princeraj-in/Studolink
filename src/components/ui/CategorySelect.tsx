import React, { useState, useRef, useEffect } from 'react';
import {
  Buildings,
  Bed,
  ForkKnife,
  CookingPot,
  BookOpen,
  BookBookmark,
  GraduationCap,
  Briefcase,
  Barbell,
  TShirt,
  PenNib,
  WifiHigh,
  Sparkle,
  MagnifyingGlass,
  CaretDown,
  Check,
  X,
  Stack,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES } from '../../lib/constants';

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

interface CategoryMeta {
  name: string;
  icon: React.ComponentType<{ className?: string; weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone' }>;
  badge?: string;
  description: string;
}

const CATEGORY_DETAILS: Record<string, Omit<CategoryMeta, 'name'>> = {
  'PG': {
    icon: Buildings,
    badge: 'Popular',
    description: 'Single & sharing rooms with food, Wi-Fi & power backup'
  },
  'Hostel': {
    icon: Bed,
    badge: 'Student Choice',
    description: 'Dedicated student hostels near major coaching hubs'
  },
  'Mess': {
    icon: ForkKnife,
    badge: 'Hygienic',
    description: 'Nutritious daily meal thalis & pure veg kitchens'
  },
  'Tiffin Service': {
    icon: CookingPot,
    description: 'Doorstep hot meal tiffin delivery for students'
  },
  'Library': {
    icon: BookOpen,
    badge: '24/7 Silent',
    description: 'Air-conditioned silent reading halls with personal lockers'
  },
  'Study Room': {
    icon: BookBookmark,
    description: 'Private quiet study cabins with high-speed internet'
  },
  'Coaching Institute': {
    icon: GraduationCap,
    badge: 'Top Faculty',
    description: 'Premier faculty centers for NEET, JEE, UPSC & CA'
  },
  'Coworking Space': {
    icon: Briefcase,
    description: 'Quiet collaborative desks, printing & fast broadband'
  },
  'Gym': {
    icon: Barbell,
    description: 'Student fitness, strength weights & morning workout zones'
  },
  'Laundry': {
    icon: TShirt,
    description: 'Express wash, dry clean & iron service for students'
  },
  'Stationery Shop': {
    icon: PenNib,
    description: 'Competitive exam books, study notes, xerox & printout'
  },
  'Wifi Service': {
    icon: WifiHigh,
    description: 'High-speed student broadband & fiber connections'
  },
  'Others': {
    icon: Sparkle,
    description: 'Student moving, medical, groceries & local assistance'
  }
};

export const CategorySelect: React.FC<CategorySelectProps> = ({
  value,
  onChange,
  placeholder = 'All Categories',
  className = '',
  isOpen: controlledIsOpen,
  onToggle
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = typeof controlledIsOpen === 'boolean';
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const handleToggle = (nextOpen: boolean) => {
    if (onToggle) {
      onToggle(nextOpen);
    }
    if (!isControlled) {
      setInternalIsOpen(nextOpen);
    }
  };

  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleToggle(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const selectedDetails = value ? CATEGORY_DETAILS[value] : null;
  const SelectedIcon = selectedDetails?.icon || Stack;

  const filteredCategories = CATEGORIES.filter(cat => {
    const details = CATEGORY_DETAILS[cat];
    const matchName = cat.toLowerCase().includes(search.toLowerCase());
    const matchDesc = details?.description.toLowerCase().includes(search.toLowerCase()) || false;
    return matchName || matchDesc;
  });

  const popularShortcuts = ['PG', 'Hostel', 'Library', 'Mess', 'Coaching Institute', 'Study Room'];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={(e) => {
            e.stopPropagation();
            handleToggle(false);
          }}
        />
      )}

      <div className={`relative ${className}`} ref={containerRef}>
        <div
          onClick={() => handleToggle(!isOpen)}
          className="w-full h-full min-h-[56px] px-4 py-3 bg-transparent text-[#0F172A] dark:text-[#F3F4F6] cursor-pointer flex items-center justify-between gap-3 group transition-colors select-none"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                value
                  ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 border-[#0F766E]/30 dark:border-[#2DD4BF]/30 text-[#0F766E] dark:text-[#2DD4BF]'
                  : 'bg-[#F1F5F9] dark:bg-[#1C222D] border-[#E5E7EB] dark:border-[#323B49] text-[#64748B] dark:text-[#9CA3AF]'
              }`}
            >
              <SelectedIcon weight="duotone" className="w-4 h-4" />
            </div>

            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider leading-none">
                Category
              </span>
              <span
                className={`text-sm font-semibold truncate mt-1 ${
                  value ? 'text-[#0F172A] dark:text-[#F3F4F6]' : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {value || placeholder}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {value && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                  setSearch('');
                }}
                className="p-1 rounded-full text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
                title="Clear Category"
              >
                <X weight="bold" className="w-3.5 h-3.5" />
              </button>
            )}
            <CaretDown
              weight="bold"
              className={`w-3.5 h-3.5 text-[#64748B] dark:text-[#9CA3AF] transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[#0F766E] dark:text-[#2DD4BF]' : ''
              }`}
            />
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute z-50 left-0 right-0 sm:left-0 sm:right-auto sm:w-[400px] md:w-[460px] max-w-[calc(100vw-32px)] mt-2 rounded-3xl overflow-hidden bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#323B49] shadow-2xl"
            >
              <div className="p-3.5 border-b border-[#E5E7EB]/70 dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/40">
                <div className="relative flex items-center bg-white dark:bg-[#1C222D] rounded-full border border-[#E5E7EB]/80 dark:border-[#323B49] focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] transition-colors">
                  <MagnifyingGlass weight="bold" className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF] ml-3.5 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search category (e.g. PG, Library, Mess)..."
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="mr-3 p-1 rounded-full text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]"
                    >
                      <X weight="bold" className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] mr-1">
                    Popular:
                  </span>
                  {popularShortcuts.map((catName) => {
                    const active = value === catName;
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => {
                          onChange(active ? '' : catName);
                          handleToggle(false);
                        }}
                        className={`text-[11px] font-medium px-3 py-1 rounded-full border transition-colors ${
                          active
                            ? 'bg-[#0F766E] dark:bg-[#2DD4BF] border-[#0F766E] dark:border-[#2DD4BF] text-white dark:text-[#0E1116]'
                            : 'bg-white dark:bg-[#1C222D] border-[#E5E7EB]/80 dark:border-[#323B49] text-[#475569] dark:text-[#9CA3AF] hover:border-[#CBD5E1] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        {catName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-2.5 max-h-[340px] overflow-y-auto space-y-1.5 custom-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    handleToggle(false);
                    setSearch('');
                  }}
                  className={`w-full p-2.5 rounded-2xl border transition-colors text-left flex items-center justify-between ${
                    !value
                      ? 'bg-[#0F766E]/8 dark:bg-[#2DD4BF]/10 border-[#0F766E]/40 dark:border-[#2DD4BF]/40 text-[#0F172A] dark:text-[#F3F4F6]'
                      : 'bg-transparent border-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                      <Stack weight="duotone" className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">All Categories</p>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Show all accommodations & services</p>
                    </div>
                  </div>
                  {!value && <Check weight="bold" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {filteredCategories.map((cat) => {
                    const details = CATEGORY_DETAILS[cat];
                    const Icon = details?.icon || Sparkle;
                    const isSelected = value === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onChange(cat);
                          handleToggle(false);
                          setSearch('');
                        }}
                        className={`p-3 rounded-2xl border transition-colors text-left flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#0F766E]/8 dark:bg-[#2DD4BF]/10 border-[#0F766E]/50 dark:border-[#2DD4BF]/50'
                            : 'bg-[#F8F9FB] dark:bg-[#1C222D]/40 border-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116]'
                                : 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF]'
                            }`}
                          >
                            <Icon weight="duotone" className="w-4 h-4" />
                          </div>

                          {isSelected ? (
                            <Check weight="bold" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                          ) : details?.badge ? (
                            <span className="text-[10px] font-medium text-[#64748B] dark:text-[#9CA3AF]">
                              {details.badge}
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <p
                            className={`text-sm font-semibold tracking-tight ${
                              isSelected ? 'text-[#0F766E] dark:text-[#2DD4BF]' : 'text-[#0F172A] dark:text-[#F3F4F6]'
                            }`}
                          >
                            {cat}
                          </p>
                          <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] leading-snug mt-0.5 line-clamp-2">
                            {details?.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {filteredCategories.length === 0 && (
                  <div className="py-8 text-center text-[#64748B] dark:text-[#9CA3AF]">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">No category matches "{search}"</p>
                    <p className="text-xs mt-1">Try searching PG, Library, Mess, Hostel or Coaching</p>
                  </div>
                )}
              </div>

              <div className="px-3.5 py-2.5 border-t border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/40 flex items-center justify-between text-xs text-[#64748B] dark:text-[#9CA3AF]">
                <span className="font-medium tabular-nums">{CATEGORIES.length} categories available</span>
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      handleToggle(false);
                    }}
                    className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold"
                  >
                    Reset filter
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
