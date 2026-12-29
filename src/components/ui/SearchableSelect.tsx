import React, { useState, useRef, useEffect } from 'react';
import { CaretDown, MagnifyingGlass, Check, X } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';

interface Option {
  value: string;
  label: string;
  group?: string;
}

interface SearchableSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: React.ReactNode;
  className?: string;
}

export function SearchableSelect({ options, value, onChange, placeholder, icon, className = '' }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (option.group && option.group.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const groupedOptions = filteredOptions.reduce((acc, option) => {
    const group = option.group || 'Ungrouped';
    if (!acc[group]) acc[group] = [];
    acc[group].push(option);
    return acc;
  }, {} as Record<string, Option[]>);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={`relative h-full ${className}`} ref={dropdownRef}>
      <div
        className={`w-full h-full min-h-[48px] ${icon ? 'pl-10' : 'pl-3.5'} pr-12 py-2.5 bg-transparent text-[#0F172A] dark:text-[#F3F4F6] cursor-pointer flex items-center justify-between transition-colors select-none`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF]">
            {icon}
          </div>
        )}
        <div className="flex flex-col text-left overflow-hidden pr-2">
          <span
            className={`text-sm font-medium truncate ${
              !selectedOption ? 'text-[#64748B] dark:text-[#6B7280]' : 'text-[#0F172A] dark:text-[#F3F4F6]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.group && (
            <span className="text-[10px] text-[#64748B] dark:text-[#9CA3AF]">
              {selectedOption.group}
            </span>
          )}
        </div>
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setSearchTerm('');
              }}
              aria-label="Clear selection"
              className="p-1 rounded-md text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
            >
              <X weight="bold" className="w-3.5 h-3.5" />
            </button>
          )}
          <CaretDown
            weight="bold"
            className={`h-3.5 w-3.5 text-[#64748B] dark:text-[#9CA3AF] transition-transform duration-200 ${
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
            className="absolute z-50 w-full min-w-[260px] sm:min-w-[300px] mt-1.5 bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#323B49] rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="p-2.5 border-b border-[#E5E7EB]/70 dark:border-[#232933] relative bg-[#F8F9FB] dark:bg-[#1C222D]/40">
              <MagnifyingGlass weight="bold" className="absolute left-5.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] dark:text-[#9CA3AF]" />
              <input
                ref={inputRef}
                type="text"
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1C222D] border border-[#E5E7EB]/80 dark:border-[#323B49] rounded-full text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors text-sm"
                placeholder="Type to filter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="max-h-[300px] overflow-y-auto p-1.5 custom-scrollbar space-y-0.5">
              <div
                className={`px-3 py-2 rounded-xl cursor-pointer flex items-center justify-between text-sm transition-colors ${
                  value === ''
                    ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                    : 'text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                }`}
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                <span>{placeholder}</span>
                {value === '' && <Check weight="bold" className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />}
              </div>

              {Object.entries(groupedOptions).map(([group, opts]) => (
                <div key={group} className="pt-1.5">
                  {group !== 'Ungrouped' && (
                    <div className="px-3 py-1 text-[10px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider flex items-center justify-between">
                      <span>{group}</span>
                      <span className="tabular-nums">{opts.length}</span>
                    </div>
                  )}
                  {opts.map(option => (
                    <div
                      key={option.value}
                      className={`px-3 py-2 rounded-xl cursor-pointer flex items-center justify-between text-sm transition-colors ${
                        value === option.value
                          ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                          : 'text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                      }`}
                      onClick={() => {
                        onChange(option.value);
                        setIsOpen(false);
                        setSearchTerm('');
                      }}
                    >
                      <span className="truncate">{option.label}</span>
                      {value === option.value && <Check weight="bold" className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />}
                    </div>
                  ))}
                </div>
              ))}

              {filteredOptions.length === 0 && (
                <div className="py-6 text-center text-[#64748B] dark:text-[#9CA3AF] text-xs">
                  No matching options found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
