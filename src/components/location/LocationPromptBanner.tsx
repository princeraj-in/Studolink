import { useState } from 'react';
import { Navigation, MapPin, X, Loader2 } from 'lucide-react';
import { useLocationContext } from '../../contexts/LocationContext';

export function LocationPromptBanner() {
  const { userLocation, isLoadingLocation, requestLiveLocation, openLocationModal } = useLocationContext();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  if (!userLocation) {
    return (
      <div className="border-b border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#151921] text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#475569] dark:text-[#9CA3AF]">
            <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
            <span>Set your city to see nearby PGs, libraries and mess services.</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => requestLiveLocation(false)}
              disabled={isLoadingLocation}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isLoadingLocation ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Detecting...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3 h-3" />
                  <span>Use GPS</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={openLocationModal}
              className="px-2.5 py-1 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] font-medium text-xs hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors cursor-pointer whitespace-nowrap"
            >
              Select city
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#0E1116] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-[#64748B] dark:text-[#9CA3AF] truncate">
          <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
          <span>Showing results near</span>
          <strong className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
            {userLocation.city}{userLocation.state ? `, ${userLocation.state}` : ''}
          </strong>
        </div>
        <button
          type="button"
          onClick={openLocationModal}
          className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold shrink-0 cursor-pointer"
        >
          Change
        </button>
      </div>
    </div>
  );
}
