import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  MapPin,
  MagnifyingGlass,
  CaretDown,
  Check,
  X,
  NavigationArrow,
  Buildings,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { STATE_CITIES } from '../../lib/constants';

interface LocationSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

const STUDENT_HUBS_INFO: Record<string, { state: string; tag: string; clusters: string; isTopHub?: boolean }> = {
  'Kota': {
    state: 'Rajasthan',
    tag: 'Coaching Capital',
    clusters: 'Landmark City, Rajiv Gandhi Nagar, Coral Park',
    isTopHub: true
  },
  'New Delhi': {
    state: 'Delhi',
    tag: 'DU & UPSC Hub',
    clusters: 'North Campus, Mukherjee Nagar, Karol Bagh, Laxmi Nagar',
    isTopHub: true
  },
  'Patna': {
    state: 'Bihar',
    tag: 'NEET & JEE Hub',
    clusters: 'Boring Road, Kankarbagh, Bazar Samiti, Musallahpur',
    isTopHub: true
  },
  'Prayagraj': {
    state: 'Uttar Pradesh',
    tag: 'Civil Services Hub',
    clusters: 'Civil Lines, Katra, Salori, Govindpur, Allahpur',
    isTopHub: true
  },
  'Bengaluru': {
    state: 'Karnataka',
    tag: 'Tech & Academy Hub',
    clusters: 'BTM Layout, Koramangala, HSR Layout, Electronic City',
    isTopHub: true
  },
  'Pune': {
    state: 'Maharashtra',
    tag: 'Oxford of the East',
    clusters: 'FC Road, Kothrud, Viman Nagar, Hinjewadi',
    isTopHub: true
  },
  'Jaipur': {
    state: 'Rajasthan',
    tag: 'State & Central Exams',
    clusters: 'Gopalpura Bypass, Tonk Phatak, Malviya Nagar',
    isTopHub: true
  },
  'Lucknow': {
    state: 'Uttar Pradesh',
    tag: 'State Exam Center',
    clusters: 'Hazratganj, Aliganj, Gomti Nagar, Kapoorthala',
    isTopHub: true
  },
  'Indore': {
    state: 'Madhya Pradesh',
    tag: 'MPPSC & Academies',
    clusters: 'Bhawarkua, Vijay Nagar, Geeta Bhawan, Navlakha',
    isTopHub: true
  },
  'Kolkata': {
    state: 'West Bengal',
    tag: 'College Street & Tech',
    clusters: 'College Street, Salt Lake, Jadavpur',
    isTopHub: true
  },
  'Ahmedabad': {
    state: 'Gujarat',
    tag: 'University Area',
    clusters: 'Navrangpura, Vastrapur, Satellite',
    isTopHub: true
  },
  'Varanasi': {
    state: 'Uttar Pradesh',
    tag: 'BHU & Central Academies',
    clusters: 'Lanka, Bhelupur, Sigra, Orderly Bazar'
  },
  'Gaya': {
    state: 'Bihar',
    tag: 'Magadh Education Hub',
    clusters: 'AP Colony, White House, Civil Lines'
  },
  'Muzaffarpur': {
    state: 'Bihar',
    tag: 'North Bihar Hub',
    clusters: 'Mithanpura, Kalambagh Road, Zero Mile'
  }
};

const TOP_FAST_HUBS = [
  'Kota', 'New Delhi', 'Patna', 'Prayagraj', 'Bengaluru', 'Pune', 'Jaipur', 'Indore', 'Lucknow'
];

export const LocationSelect: React.FC<LocationSelectProps> = ({
  value,
  onChange,
  placeholder = 'All Cities',
  className = '',
  isOpen: controlledIsOpen,
  onToggle
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = typeof controlledIsOpen === 'boolean';
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const handleToggle = (nextOpen: boolean) => {
    if (onToggle) onToggle(nextOpen);
    if (!isControlled) setInternalIsOpen(nextOpen);
  };

  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState<string>('All');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) handleToggle(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const selectedStateName = useMemo(() => {
    if (!value) return null;
    for (const [state, cities] of Object.entries(STATE_CITIES)) {
      if (cities.includes(value)) return state;
    }
    return null;
  }, [value]);

  const allStates = useMemo(() => ['All', ...Object.keys(STATE_CITIES)], []);

  const filteredCityList = useMemo(() => {
    const list: Array<{ city: string; state: string; hubInfo?: typeof STUDENT_HUBS_INFO[string] }> = [];
    for (const [state, cities] of Object.entries(STATE_CITIES)) {
      if (selectedState !== 'All' && state !== selectedState) continue;
      for (const city of cities) {
        const hubInfo = STUDENT_HUBS_INFO[city];
        const matchSearch =
          !search ||
          city.toLowerCase().includes(search.toLowerCase()) ||
          state.toLowerCase().includes(search.toLowerCase()) ||
          (hubInfo?.clusters && hubInfo.clusters.toLowerCase().includes(search.toLowerCase())) ||
          (hubInfo?.tag && hubInfo.tag.toLowerCase().includes(search.toLowerCase()));
        if (matchSearch) list.push({ city, state, hubInfo });
      }
    }
    list.sort((a, b) => {
      const aHub = a.hubInfo?.isTopHub ? 1 : 0;
      const bHub = b.hubInfo?.isTopHub ? 1 : 0;
      if (aHub !== bHub) return bHub - aHub;
      return a.city.localeCompare(b.city);
    });
    return list;
  }, [search, selectedState]);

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
              <MapPin weight="duotone" className="w-4 h-4" />
            </div>

            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider leading-none">
                Location
              </span>
              <div className="flex items-center gap-1.5 truncate mt-1">
                <span
                  className={`text-sm font-semibold truncate ${
                    value ? 'text-[#0F172A] dark:text-[#F3F4F6]' : 'text-[#64748B] dark:text-[#9CA3AF]'
                  }`}
                >
                  {value || placeholder}
                </span>
                {selectedStateName && (
                  <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] shrink-0">
                    · {selectedStateName}
                  </span>
                )}
              </div>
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
                title="Clear Location"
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
              className="absolute z-50 left-0 right-0 sm:left-auto sm:right-0 sm:w-[440px] md:w-[500px] max-w-[calc(100vw-32px)] mt-2 rounded-3xl overflow-hidden bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#323B49] shadow-2xl"
            >
              <div className="p-3.5 border-b border-[#E5E7EB]/70 dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/40">
                <div className="relative flex items-center bg-white dark:bg-[#1C222D] rounded-full border border-[#E5E7EB]/80 dark:border-[#323B49] focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] transition-colors">
                  <MagnifyingGlass weight="bold" className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF] ml-3.5 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search city, state or area..."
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

                <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-1 custom-scrollbar">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF] shrink-0 mr-1">
                    Popular:
                  </span>
                  {TOP_FAST_HUBS.map((hubCity) => {
                    const active = value === hubCity;
                    return (
                      <button
                        key={hubCity}
                        type="button"
                        onClick={() => {
                          onChange(active ? '' : hubCity);
                          handleToggle(false);
                        }}
                        className={`text-[11px] font-medium px-3 py-1 rounded-full border shrink-0 transition-colors ${
                          active
                            ? 'bg-[#0F766E] dark:bg-[#2DD4BF] border-[#0F766E] dark:border-[#2DD4BF] text-white dark:text-[#0E1116]'
                            : 'bg-white dark:bg-[#1C222D] border-[#E5E7EB]/80 dark:border-[#323B49] text-[#475569] dark:text-[#9CA3AF] hover:border-[#CBD5E1] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        {hubCity}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[#E5E7EB]/70 dark:border-[#232933] overflow-x-auto pb-0.5 custom-scrollbar">
                  {allStates.map((st) => {
                    const isStateActive = selectedState === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSelectedState(st)}
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0 transition-colors ${
                          isStateActive
                            ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                            : 'text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                        }`}
                      >
                        {st}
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
                    setSelectedState('All');
                  }}
                  className={`w-full p-2.5 rounded-2xl border transition-colors text-left flex items-center justify-between ${
                    !value
                      ? 'bg-[#0F766E]/8 dark:bg-[#2DD4BF]/10 border-[#0F766E]/40 dark:border-[#2DD4BF]/40'
                      : 'bg-transparent border-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                      <NavigationArrow weight="duotone" className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">All Locations (Pan India)</p>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Explore student spaces across all cities</p>
                    </div>
                  </div>
                  {!value && <Check weight="bold" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {filteredCityList.map(({ city, state, hubInfo }) => {
                    const isSelected = value === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          onChange(city);
                          handleToggle(false);
                          setSearch('');
                        }}
                        className={`p-3 rounded-2xl border transition-colors text-left flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#0F766E]/8 dark:bg-[#2DD4BF]/10 border-[#0F766E]/50 dark:border-[#2DD4BF]/50'
                            : 'bg-[#F8F9FB] dark:bg-[#1C222D]/40 border-transparent hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 overflow-hidden">
                          <div
                            className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                              isSelected
                                ? 'bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116]'
                                : 'bg-white dark:bg-[#151921] text-[#64748B] dark:text-[#9CA3AF]'
                            }`}
                          >
                            <Buildings weight="duotone" className="w-3.5 h-3.5" />
                          </div>
                          <div className="overflow-hidden">
                            <div className="flex items-baseline gap-1.5 flex-wrap">
                              <span
                                className={`text-sm font-semibold ${
                                  isSelected ? 'text-[#0F766E] dark:text-[#2DD4BF]' : 'text-[#0F172A] dark:text-[#F3F4F6]'
                                }`}
                              >
                                {city}
                              </span>
                              <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">{state}</span>
                            </div>
                            {hubInfo?.tag && (
                              <p className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 truncate">
                                {hubInfo.tag}
                              </p>
                            )}
                            {hubInfo?.clusters && (
                              <p className="text-[10px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 line-clamp-1">
                                {hubInfo.clusters}
                              </p>
                            )}
                          </div>
                        </div>

                        {isSelected && <Check weight="bold" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>

                {filteredCityList.length === 0 && (
                  <div className="py-8 text-center text-[#64748B] dark:text-[#9CA3AF]">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">No city found for "{search}"</p>
                    <p className="text-xs mt-1">Try switching to "All" states or search another city</p>
                  </div>
                )}
              </div>

              <div className="px-3.5 py-2.5 border-t border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/40 flex items-center justify-between text-xs text-[#64748B] dark:text-[#9CA3AF]">
                <span className="font-medium tabular-nums">{filteredCityList.length} cities available</span>
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      handleToggle(false);
                    }}
                    className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold"
                  >
                    Reset city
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
