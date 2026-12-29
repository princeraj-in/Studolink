import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight,
  Eye,
  PlusCircle,
  ShoppingBag,
  Building2,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface ListingSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'accommodation' | 'marketplace';
  itemId?: string;
  itemTitle: string;
  city?: string;
  price?: number;
  category?: string;
  imageThumbnail?: string;
  onAddAnother?: () => void;
}

export const ListingSuccessModal: React.FC<ListingSuccessModalProps> = ({
  isOpen,
  onClose,
  type,
  itemId,
  itemTitle,
  city,
  price,
  category,
  imageThumbnail,
  onAddAnother
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const isAccommodation = type === 'accommodation';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0F172A]/60 dark:bg-black/70 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-2xl overflow-hidden z-10 my-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-2 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer z-20"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col items-center text-center space-y-3 pt-1">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  isAccommodation
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60'
                    : 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0F766E]/20 dark:border-[#2DD4BF]/20'
                }`}
              >
                {isAccommodation ? (
                  <Clock className="w-7 h-7" />
                ) : (
                  <CheckCircle2 className="w-7 h-7" />
                )}
              </div>

              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-wider mb-1 ${
                    isAccommodation
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#0F766E] dark:text-[#2DD4BF]'
                  }`}
                >
                  {isAccommodation ? 'Under Review • समीक्षाधीन' : 'Live Now • लाइव'}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
                  {isAccommodation
                    ? 'Listing Submitted for Review'
                    : 'Item Published on Marketplace'}
                </h3>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center gap-3.5">
              {imageThumbnail ? (
                <img
                  src={imageThumbnail}
                  alt={itemTitle}
                  className="w-16 h-16 rounded-lg object-cover border border-[#E5E7EB] dark:border-[#323B49] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-[#F1F5F9] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] flex items-center justify-center text-[#64748B] shrink-0">
                  {isAccommodation ? <Building2 className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-0.5">
                  {category && (
                    <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] uppercase">
                      {category}
                    </span>
                  )}
                  {city && <span className="truncate">· {city}</span>}
                </div>
                <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">{itemTitle}</h4>
                {typeof price === 'number' && (
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                    ₹{price.toLocaleString('en-IN')}
                    {isAccommodation && (
                      <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] font-normal"> /month</span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {isAccommodation ? (
              <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Verification Policy</span>
                </div>
                <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                  फर्जी ब्रोकर्स और स्कैम रोकने के लिए हर नई लिस्टिंग को हमारे मॉडरेटर्स द्वारा चेक किया जाता है।
                </p>
                <div className="pt-2 border-t border-amber-200/70 dark:border-amber-900/40 space-y-1 text-[#475569] dark:text-[#9CA3AF]">
                  <p>
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">1. Profile:</strong> तुरंत "Under Review" स्थिति में दिखेगी।
                  </p>
                  <p>
                    <strong className="text-[#0F172A] dark:text-[#F3F4F6]">2. Public Search:</strong> अप्रूव होते ही 12–24 घंटे में पूरे शहर को लाइव दिखेगी।
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#0F766E]/6 dark:bg-[#2DD4BF]/8 border border-[#0F766E]/20 dark:border-[#2DD4BF]/20 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Direct Student Marketplace</span>
                </div>
                <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                  आपका आइटम अब Marketplace में लाइव है! {city ? `${city} के` : 'आपके शहर के'} छात्र आपसे सीधे चैट या संपर्क कर सकते हैं।
                </p>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(isAccommodation ? '/my-listings' : '/marketplace');
                }}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors cursor-pointer"
              >
                {isAccommodation ? <Building2 className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>{isAccommodation ? 'View My Listings' : 'Browse Marketplace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(isAccommodation && itemId ? `/listing/${itemId}` : '/profile');
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-medium text-xs transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>{isAccommodation && itemId ? 'Preview Details' : 'My Profile'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onAddAnother) {
                      onAddAnother();
                    } else {
                      navigate('/');
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-medium text-xs transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>{onAddAnother ? (isAccommodation ? 'Add Another' : 'Sell Another') : 'Back to Home'}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
