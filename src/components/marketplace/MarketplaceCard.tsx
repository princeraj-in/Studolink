import React from 'react';
import { motion } from 'motion/react';
import { MarketplaceItem } from '../../types';
import {
  Phone,
  WhatsappLogo,
  SealCheck,
  BookOpenText,
  Wind,
  Bicycle,
  Desk,
  Lamp,
  Bed,
  Package,
} from '@phosphor-icons/react';
import { APP_CONFIG } from '../../lib/appConfig';
import { VerifiedStudentBadge } from '../common/TrustBadge';
import { formatWhatsAppUrl } from '../../lib/utils';
import { FadeImage, SPRING_SNAPPY } from '../ui/MotionPrimitives';

interface MarketplaceCardProps {
  item: MarketplaceItem;
  onOpenDetails: (item: MarketplaceItem) => void;
}

export function getCategoryPlaceholder(category: string) {
  const key = category.toLowerCase();
  if (key.includes('book') || key.includes('note')) return { Icon: BookOpenText, label: 'Books & Notes' };
  if (key.includes('cooler') || key.includes('fan')) return { Icon: Wind, label: 'Coolers & Fans' };
  if (key.includes('cycle') || key.includes('bike')) return { Icon: Bicycle, label: 'Cycles & Bikes' };
  if (key.includes('furniture') || key.includes('table')) return { Icon: Desk, label: 'Study Furniture' };
  if (key.includes('electronic') || key.includes('gadget') || key.includes('lamp')) return { Icon: Lamp, label: 'Electronics' };
  if (key.includes('mattress') || key.includes('bed')) return { Icon: Bed, label: 'Bedding' };
  return { Icon: Package, label: category || 'Student item' };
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
        ? `Hi ${item.sellerName}, maine Studolink par aapka Free Study Material "${item.title}" dekha. Kya ye abhi available hai?`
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

  const hasPhoto = Boolean(item.images && item.images.length > 0 && item.images[0]);
  const { Icon: PlaceholderIcon, label: placeholderLabel } = getCategoryPlaceholder(item.category);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={SPRING_SNAPPY}
      onClick={() => onOpenDetails(item)}
      className="group flex flex-col h-full cursor-pointer card-content-auto"
    >
      {/* Square Product Frame — Real Photo OR Clean Neutral Category Placeholder */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F3F2EE] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]">
        {hasPhoto ? (
          <FadeImage
            src={item.images[0]!}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#F3F2EE] dark:bg-[#151921] group-hover:bg-[#F0FDFA] dark:group-hover:bg-[#1A2229] transition-colors">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#2A3240] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
              <PlaceholderIcon size={32} weight="duotone" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F6]">
                {placeholderLabel}
              </p>
              <p className="text-[11px] text-[#6B7280] dark:text-[#8B95A5]">
                No photo uploaded yet
              </p>
            </div>
          </div>
        )}

        {item.price === 0 && item.status !== 'sold' && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-[11px] font-semibold">
            Free
          </span>
        )}

        {discountPercent && item.price > 0 && item.status !== 'sold' && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#2A3240] text-[#111827] dark:text-[#F3F4F6] text-[11px] font-semibold tabular-nums">
            −{discountPercent}%
          </span>
        )}

        <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-[#0E1116]/90 border border-[#E5E7EB] dark:border-[#2A3240] text-[#4B5563] dark:text-[#B4BCC8] text-[11px] font-medium">
          {item.condition}
        </span>

        {item.status === 'sold' && (
          <div className="absolute inset-0 bg-black/58 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white text-[#111827] font-semibold text-xs">
              {item.price === 0 ? 'Handed over' : 'Sold out'}
            </span>
          </div>
        )}
      </div>

      {/* Clean Editorial Metadata */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col">
        <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] truncate">
          {item.category} · {item.city}
        </p>

        <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#111827] dark:text-[#F3F4F6] line-clamp-2 mt-1 group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
          {item.title}
        </h3>

        <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
          {item.price === 0 ? (
            <span className="font-display text-[15px] font-bold text-[#0F766E] dark:text-[#2DD4BF]">
              Free (₹0)
            </span>
          ) : (
            <>
              <span className="font-display text-[15px] font-bold text-[#111827] dark:text-[#F3F4F6]">
                ₹{item.price.toLocaleString('en-IN')}
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="text-xs text-[#6B7280] dark:text-[#8B95A5] line-through">
                  ₹{item.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </>
          )}
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] min-w-0">
            {item.isStudentVerified ? (
              <VerifiedStudentBadge size="sm" variant="icon-only" />
            ) : (
              <SealCheck size={13} weight="duotone" className="text-[#6B7280] dark:text-[#8B95A5] shrink-0" />
            )}
            <span className="truncate">{item.sellerName}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleWhatsAppClick}
              disabled={item.status === 'sold'}
              aria-label="WhatsApp seller"
              className="h-8 w-8 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] hover:border-emerald-600 dark:hover:border-emerald-400 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <WhatsappLogo size={15} weight="fill" />
            </button>
            <button
              type="button"
              onClick={handleCallClick}
              disabled={item.status === 'sold'}
              aria-label="Call seller"
              className="h-8 w-8 rounded-full bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:!text-[#0E1116] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <Phone size={14} weight="fill" className="text-current" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
