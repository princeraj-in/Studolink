import React, { useState } from 'react';
import { ShoppingBag, Search, Trash2, Phone, Star } from 'lucide-react';
import { MarketplaceItem } from '../../types';

interface AdminMarketplaceTabProps {
  items: MarketplaceItem[];
  onToggleStatus: (id: string, currentStatus: 'available' | 'sold') => void;
  onToggleFeatured: (id: string, currentFeatured: boolean) => void;
  onDeleteItem: (id: string) => void;
}

export const AdminMarketplaceTab: React.FC<AdminMarketplaceTabProps> = ({
  items,
  onToggleStatus,
  onToggleFeatured,
  onDeleteItem,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'sold'>('all');
  const [search, setSearch] = useState('');

  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch = search === '' ||
      item.title?.toLowerCase().includes(q) ||
      item.sellerName?.toLowerCase().includes(q) ||
      item.city?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">

      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-x-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors tabular-nums whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
            }`}
          >
            All ({items.length})
          </button>
          <button
            onClick={() => setStatusFilter('available')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors tabular-nums whitespace-nowrap ${
              statusFilter === 'available'
                ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs'
                : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
            }`}
          >
            Available ({items.filter(i => i.status === 'available').length})
          </button>
          <button
            onClick={() => setStatusFilter('sold')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors tabular-nums whitespace-nowrap ${
              statusFilter === 'sold'
                ? 'bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
            }`}
          >
            Sold ({items.filter(i => i.status === 'sold').length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items, sellers, cities..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
          />
        </div>
      </div>

      {/* Grid of Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] hover:border-[#CBD5E1] dark:hover:border-[#323B49] overflow-hidden transition-colors flex flex-col justify-between group"
          >
            <div>
              {/* Image Preview */}
              <div className="relative aspect-[4/3] bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                {item.images && item.images.length > 0 ? (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#64748B] dark:text-[#6B7280] text-xs">
                    No image
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                      item.status === 'available'
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0E1116]'
                        : 'bg-[#0F172A]/80 text-white'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5">
                  <button
                    onClick={() => onToggleFeatured(item.id, item.featured || false)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      item.featured
                        ? 'bg-amber-500 text-white'
                        : 'bg-white/90 dark:bg-[#151921]/90 text-[#475569] dark:text-[#9CA3AF] hover:text-amber-500'
                    }`}
                    title={item.featured ? 'Unfeature' : 'Feature on Marketplace'}
                  >
                    <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] truncate">
                    {item.category} · {item.condition}
                  </span>
                  <span className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums shrink-0">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-1">
                  {item.title}
                </h4>

                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] line-clamp-2 leading-relaxed">
                  {item.description}
                </p>

                <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#232933] text-[11px] text-[#64748B] dark:text-[#9CA3AF] flex items-center justify-between gap-2">
                  <span className="truncate">{item.city}</span>
                  <span className="truncate">{item.sellerName}</span>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="px-4 py-3 border-t border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/60 flex items-center justify-between gap-2">
              <button
                onClick={() => onToggleStatus(item.id, item.status)}
                className="text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] px-2.5 py-1.5 rounded-md bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] transition-colors"
              >
                {item.status === 'available' ? 'Mark Sold' : 'Mark Available'}
              </button>

              <div className="flex items-center gap-1">
                <a
                  href={`tel:${item.sellerPhone}`}
                  className="p-1.5 rounded-md text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:bg-white dark:hover:bg-[#151921] transition-colors"
                  title={`Call seller ${item.sellerPhone}`}
                >
                  <Phone className="w-4 h-4" />
                </a>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 rounded-md text-[#64748B] dark:text-[#9CA3AF] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#323B49] bg-white dark:bg-[#151921]">
            <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-[#64748B] dark:text-[#6B7280]" />
            <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm">
              No marketplace items match this filter
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
