import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CircleNotch,
  CheckCircle,
  MapPin,
  NavigationArrow,
} from '@phosphor-icons/react';
import { useLocationContext } from '../../contexts/LocationContext';

export function LocationPermissionModal() {
  const {
    userLocation,
    isLoadingLocation,
    requestLiveLocation,
    openLocationModal,
    hasPrompted,
  } = useLocationContext();

  const [isOpen, setIsOpen] = useState(false);
  const [successDetectedCity, setSuccessDetectedCity] = useState<string | null>(null);
  const [hasError, setHasError] = useState<string | null>(null);

  useEffect(() => {
    if (!userLocation && !hasPrompted) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [userLocation, hasPrompted]);

  const handleAllowLocation = async () => {
    setHasError(null);
    const loc = await requestLiveLocation(false);
    if (loc) {
      setSuccessDetectedCity(loc.city);
      setTimeout(() => {
        setIsOpen(false);
      }, 1200);
    } else {
      setHasError('Could not detect GPS. You can choose your city manually below.');
    }
  };

  const handleSelectCityManually = () => {
    setIsOpen(false);
    openLocationModal();
  };

  const handleDismiss = () => {
    localStorage.setItem('studolink_location_prompted', 'true');
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="location-permission-modal-wrapper"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={handleDismiss}
            className="fixed inset-0 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 14 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 14 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            className="relative w-full max-w-[380px] bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-3xl shadow-2xl overflow-hidden z-10 p-7 sm:p-8 text-center"
          >
            <button
              type="button"
              onClick={handleDismiss}
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" weight="bold" />
            </button>

            {successDetectedCity ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-6 text-center space-y-3"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="w-9 h-9" weight="fill" />
                </div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                  Location set
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF]">
                  Showing verified stays near{' '}
                  <strong className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    {successDetectedCity}
                  </strong>
                </p>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mb-5">
                  <MapPin className="w-8 h-8" weight="duotone" />
                </div>

                <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] mb-2">
                  Set your study city
                </h2>

                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed max-w-[290px] mx-auto mb-6">
                  Allow location to discover verified PGs, hygienic mess services &amp; quiet libraries closest to your coaching hub.
                </p>

                {hasError && (
                  <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 py-2.5 px-3.5 rounded-2xl mb-4 text-center w-full">
                    {hasError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleAllowLocation}
                  disabled={isLoadingLocation}
                  className="w-full py-3.5 px-6 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoadingLocation ? (
                    <>
                      <CircleNotch className="w-4 h-4 animate-spin" />
                      <span>Detecting…</span>
                    </>
                  ) : (
                    <>
                      <NavigationArrow className="w-4 h-4" weight="fill" />
                      <span>Use current location</span>
                    </>
                  )}
                </button>

                <div className="mt-4 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectCityManually}
                    className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline transition-colors cursor-pointer py-1 inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5" weight="bold" />
                    <span>Choose city manually</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDismiss}
                    className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer py-0.5"
                  >
                    Maybe later
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
