import React, { useState } from 'react';
import { MapPin, Navigation, Search, X, Check, AlertCircle, Loader2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-xl p-6 max-h-[90vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#232933]">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              Choose your city
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
              See PGs, libraries and mess services closest to your study hub.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {userLocation && (
          <div className="p-3 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {userLocation.city}{userLocation.state ? `, ${userLocation.state}` : ''}
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  {userLocation.isLiveDetected ? 'Detected via GPS' : 'Manually selected'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearLocation}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-medium shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={handleDetectLive}
          disabled={isLoadingLocation}
          className="w-full py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          {isLoadingLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          <span>{isLoadingLocation ? 'Detecting location...' : 'Use my current location'}</span>
        </button>

        {locationError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{locationError}</p>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search any Indian city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="max-h-44 overflow-y-auto space-y-1 p-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116]">
            {filteredCities.length > 0 ? (
              filteredCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleSelectCity(city)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-white dark:hover:bg-[#1C222D] text-sm text-[#0F172A] dark:text-[#F3F4F6] flex items-center justify-between cursor-pointer"
                >
                  <span>{city}</span>
                  <span className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">Select</span>
                </button>
              ))
            ) : (
              <div className="p-3 text-center text-xs text-[#64748B] dark:text-[#9CA3AF]">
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
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-2.5">Popular hubs</p>
          <div className="grid grid-cols-2 gap-2">
            {POPULAR_HUBS.map((hub) => {
              const selected = userLocation?.city?.toLowerCase() === hub.name.toLowerCase();
              return (
                <button
                  key={hub.name}
                  type="button"
                  onClick={() => handleSelectCity(hub.name, hub.state)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0F766E] bg-[#0F766E]/8 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10'
                      : 'border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] hover:border-[#CBD5E1] dark:hover:border-[#323B49]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${selected ? 'text-[#0F766E] dark:text-[#2DD4BF]' : 'text-[#0F172A] dark:text-[#F3F4F6]'}`}>
                      {hub.name}
                    </span>
                    {selected && <Check className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />}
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
