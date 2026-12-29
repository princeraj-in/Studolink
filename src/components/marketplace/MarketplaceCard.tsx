import React from 'react';
import { motion } from 'motion/react';
import { MarketplaceItem } from '../../types';
import { MapPin, Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../lib/appConfig';
import { VerifiedStudentBadge } from '../common/TrustBadge';
import { formatWhatsAppUrl } from '../../lib/utils';
import { MEDIA_ASSETS } from '../../lib/mediaAssets';
import { SPRING_SNAPPY } from '../ui/MotionPrimitives';

interface MarketplaceCardProps {
  item: MarketplaceItem;
  onOpenDetails: (item: MarketplaceItem) => void;
}

export const MarketplaceCard: React.FC<MarketplaceCardProps> = ({ item, onOpenDetails }) => {
  const discountPercent =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : null;

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const phone = item.whatsappNumber || item.sellerPhone;
    if (!phone) {
      onOpenDetails(item);
      return;
    }
    const itemUrl = APP_CONFIG.getMarketplaceUrl(item.id);
    const text =
      item.price === 0
        ? `Hi ${item.sellerName}, maine Studolink par aapka Free Study Material Giveaway "${item.title}" dekha. Kya ye abhi available hai collect karne ke liye?`
        : `Hi ${item.sellerName}, maine Studolink Student Marketplace (${itemUrl}) par aapka item "${item.title}" dekha. Kya ye abhi available hai?`;
    window.open(formatWhatsAppUrl(phone, text), '_blank', 'noopener,noreferrer');
  };

  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.sellerPhone) {
      onOpenDetails(item);
      return;
    }
    window.location.href = `tel:${item.sellerPhone}`;
  };

  const fallbackImage = MEDIA_ASSETS.marketplaceEssentials;
  const displayImage = item.images && item.images.length > 0 ? item.images[0] : fallbackImage;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={SPRING_SNAPPY}
      onClick={() => onOpenDetails(item)}
      className="group flex flex-col h-full cursor-pointer card-content-auto"
    >
      {/* Frameless Photo Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#E5E7EB]/60 dark:bg-[#1C222D]">
        <img
          src={displayImage}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src = fallbackImage;
          }}
        />

        {item.price === 0 && item.status !== 'sold' && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-semibold shadow-xs">
            Free
          </span>
        )}

        {discountPercent && item.price > 0 && item.status !== 'sold' && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 dark:bg-[#151921]/90 backdrop-blur-md text-[#0F172A] dark:text-[#F3F4F6] text-[11px] font-semibold tabular-nums shadow-xs">
            −{discountPercent}%
          </span>
        )}

        {item.status === 'sold' && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white text-[#0F172A] font-semibold text-xs">
              {item.price === 0 ? 'Handed over' : 'Sold out'}
            </span>
          </div>
        )}
      </div>

      {/* Crisp Open Editorial Metadata */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <span className="truncate">
            <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF]">{item.category}</span>
            {' · '}
            {item.price === 0 ? 'Giveaway' : item.condition}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 truncate max-w-[42%]">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{item.city}</span>
          </span>
        </div>

        <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-2 mt-1 group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
          {item.title}
        </h3>

        <div className="flex items-baseline gap-2 mt-2 tabular-nums">
          {item.price === 0 ? (
            <span className="font-display text-base font-bold text-emerald-700 dark:text-emerald-400">
              Free (₹0)
            </span>
          ) : (
            <>
              <span className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                ₹{item.price.toLocaleString('en-IN')}
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="text-xs text-[#94A3B8] line-through">
                  ₹{item.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </>
          )}
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#9CA3AF] min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
            <span className="truncate">{item.sellerName}</span>
            {item.isStudentVerified && <VerifiedStudentBadge size="sm" />}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleWhatsAppClick}
              disabled={item.status === 'sold'}
              aria-label="WhatsApp seller"
              className="h-8 w-8 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] hover:border-emerald-600 dark:hover:border-emerald-400 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCallClick}
              disabled={item.status === 'sold'}
              aria-label="Call seller"
              className="h-8 w-8 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <Phone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
