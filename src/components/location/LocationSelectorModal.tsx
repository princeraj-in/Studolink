import React, { useState } from 'react';
import {
  MapPin,
  NavigationArrow,
  MagnifyingGlass,
  X,
  Check,
  WarningCircle,
  CircleNotch,
} from '@phosphor-icons/react';
import { useLocationContext } from '../../contexts/LocationContext';
import { ALL_CITIES } from '../../lib/constants';

interface LocationSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_HUBS = [
  { name: 'Kota', state: 'Rajasthan', tag: 'JEE / NEET' },
  { name: 'New Delhi', state: 'Delhi', tag: 'UPSC / DU' },
  { name: 'Patna', state: 'Bihar', tag: 'BPSC / Exams' },
  { name: 'Bengaluru', state: 'Karnataka', tag: 'Tech Hub' },
  { name: 'Pune', state: 'Maharashtra', tag: 'Colleges' },
  { name: 'Lucknow', state: 'Uttar Pradesh', tag: 'UPPSC' },
  { name: 'Jaipur', state: 'Rajasthan', tag: 'Education' },
  { name: 'Indore', state: 'Madhya Pradesh', tag: 'MPPSC' },
];

export function LocationSelectorModal({ isOpen, onClose }: LocationSelectorModalProps) {
  const {
    userLocation,
    isLoadingLocation,
    locationError,
    requestLiveLocation,
    setManualLocation,
    clearLocation,
  } = useLocationContext();

  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const handleDetectLive = async () => {
    const loc = await requestLiveLocation(false);
    if (loc) onClose();
  };

  const handleSelectCity = (cityName: string, stateName?: string) => {
    setManualLocation(cityName, stateName);
    onClose();
  };

  const filteredCities = searchQuery.trim()
    ? ALL_CITIES.filter((c) => c.toLowerCase().includes(searchQuery.toLowerCase().trim())).slice(0, 12)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#232933]">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              Choose your city
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
              See PGs, libraries and mess services closest to your study hub.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" weight="bold" />
          </button>
        </div>

        {userLocation && (
          <div className="px-4 py-3 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" weight="fill" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {userLocation.city}
                  {userLocation.state ? `, ${userLocation.state}` : ''}
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  {userLocation.isLiveDetected ? 'Detected via GPS' : 'Manually selected'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearLocation}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleDetectLive}
          disabled={isLoadingLocation}
          className="w-full py-3 px-5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          {isLoadingLocation ? (
            <CircleNotch className="w-4 h-4 animate-spin" />
          ) : (
            <NavigationArrow className="w-4 h-4" weight="fill" />
          )}
          <span>{isLoadingLocation ? 'Detecting location…' : 'Use my current location'}</span>
        </button>

        {locationError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
            <WarningCircle className="w-4 h-4 shrink-0 mt-0.5" weight="fill" />
            <p>{locationError}</p>
          </div>
        )}

        <div className="relative">
          <MagnifyingGlass
            className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]"
            weight="bold"
          />
          <input
            type="text"
            placeholder="Search any Indian city…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-9 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" weight="bold" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="max-h-44 overflow-y-auto divide-y divide-[#E5E7EB] dark:divide-[#232933] rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116]">
            {filteredCities.length > 0 ? (
              filteredCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleSelectCity(city)}
                  className="w-full text-left px-4 py-2.5 hover:bg-white dark:hover:bg-[#1C222D] text-sm text-[#0F172A] dark:text-[#F3F4F6] flex items-center justify-between cursor-pointer"
                >
                  <span>{city}</span>
                  <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">Select</span>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-[#64748B] dark:text-[#9CA3AF]">
                No city match.{' '}
                <button
                  type="button"
                  onClick={() => handleSelectCity(searchQuery.trim())}
                  className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold underline cursor-pointer"
                >
                  Use &ldquo;{searchQuery.trim()}&rdquo;
                </button>
              </div>
            )}
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider mb-3">
            Popular hubs
          </p>
          <div className="grid grid-cols-2 gap-2">
            {POPULAR_HUBS.map((hub) => {
              const selected = userLocation?.city?.toLowerCase() === hub.name.toLowerCase();
              return (
                <button
                  key={hub.name}
                  type="button"
                  onClick={() => handleSelectCity(hub.name, hub.state)}
                  className={`p-3.5 rounded-2xl text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 ring-1 ring-[#0F766E] dark:ring-[#2DD4BF]'
                      : 'bg-[#F8F9FB] dark:bg-[#1C222D] hover:bg-[#F1F5F9] dark:hover:bg-[#232933]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-display text-sm font-semibold ${
                        selected
                          ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                          : 'text-[#0F172A] dark:text-[#F3F4F6]'
                      }`}
                    >
                      {hub.name}
                    </span>
                    {selected && (
                      <Check className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" weight="bold" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                    {hub.state} · {hub.tag}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
