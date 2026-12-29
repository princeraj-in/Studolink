import React from 'react';
import { MarketplaceItem } from '../../types';
import { MapPin, Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../lib/appConfig';
import { VerifiedStudentBadge } from '../common/TrustBadge';
import { formatWhatsAppUrl } from '../../lib/utils';
import { MEDIA_ASSETS } from '../../lib/mediaAssets';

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
    <div
      onClick={() => onOpenDetails(item)}
      className="group flex flex-col h-full rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden cursor-pointer transition-all duration-150 hover:border-[#CBD5E1] dark:hover:border-[#323B49] hover:shadow-md dark:hover:shadow-none card-content-auto"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#1C222D]">
        <img
          src={displayImage}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            (e.target as HTMLImageElement).src = fallbackImage;
          }}
        />
        {item.status === 'sold' && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-lg bg-white text-[#0F172A] font-semibold text-xs">
              {item.price === 0 ? 'Handed over' : 'Sold out'}
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        {/* Unboxed metadata row */}
        <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#9CA3AF] mb-1.5 truncate">
          <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
            {item.category}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.price === 0 ? 'Free giveaway' : item.condition}</span>
        </div>

        <h3 className="font-display text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-2 group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
          {item.title}
        </h3>

        <div className="flex items-baseline gap-2 mt-2 tabular-nums">
          {item.price === 0 ? (
            <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">Free (₹0)</span>
          ) : (
            <>
              <span className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                ₹{item.price.toLocaleString('en-IN')}
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="text-xs text-[#94A3B8] line-through">
                  ₹{item.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {discountPercent && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {discountPercent}% off
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-[#64748B] dark:text-[#9CA3AF] mt-2">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {item.city}
            {item.area ? ` · ${item.area}` : ''}
          </span>
        </div>

        <div className="mt-auto pt-3.5 mt-3.5 border-t border-[#F1F5F9] dark:border-[#232933] space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
            <span className="flex items-center gap-1 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{item.sellerName}</span>
            </span>
            {item.isStudentVerified && <VerifiedStudentBadge size="sm" />}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleWhatsAppClick}
              disabled={item.status === 'sold'}
              className="w-full py-2 px-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] hover:border-emerald-600 dark:hover:border-emerald-400 text-[#0F172A] dark:text-[#F3F4F6] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleCallClick}
              disabled={item.status === 'sold'}
              className="w-full py-2 px-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
