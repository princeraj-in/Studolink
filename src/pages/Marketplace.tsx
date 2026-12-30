import { useState, useEffect, useMemo } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { MarketplaceItem } from '../types';
import { INITIAL_MARKETPLACE_ITEMS } from '../lib/marketplaceData';
import { MarketplaceCard } from '../components/marketplace/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/marketplace/MarketplaceDetailModal';
import { MarketplaceGridSkeleton } from '../components/common/SkeletonLoaders';
import { useLocationContext } from '../contexts/LocationContext';
import { Link, useSearchParams } from 'react-router-dom';
import { Storefront, MagnifyingGlass, Plus, MapPin, X, CaretDown } from '@phosphor-icons/react';
import { SEOHead } from '../components/common/SEOHead';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/ui/MotionPrimitives';

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const initialCategoryParam = searchParams.get('category');

  const { userLocation, openLocationModal } = useLocationContext();

  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (initialCategoryParam === 'FreeStudy' || initialCategoryParam === 'Free Books & Notes') {
      return 'FreeStudy';
    }
    return 'All';
  });
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedItemForModal, setSelectedItemForModal] = useState<MarketplaceItem | null>(null);

  useEffect(() => {
    if (userLocation?.city && !selectedCity) {
      setSelectedCity(userLocation.city);
    }
  }, [userLocation?.city]);

  useEffect(() => {
    const fetchMarketplaceItems = async () => {
      try {
        const q = query(collection(db, 'marketplace_items'), orderBy('createdAt', 'desc'));
        const snapshot = await Promise.race([
          getDocs(q),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Marketplace fetch timeout')), 5000)),
        ]);
        const firestoreData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MarketplaceItem));
        if (firestoreData.length > 0) {
          const existingIds = new Set(firestoreData.map(d => d.id));
          const demoRemaining = INITIAL_MARKETPLACE_ITEMS.filter(demo => !existingIds.has(demo.id));
          setItems([...firestoreData, ...demoRemaining]);
        } else {
          setItems(INITIAL_MARKETPLACE_ITEMS);
        }
      } catch (err) {
        console.warn('Notice: Marketplace fetch delayed or offline:', err);
        setItems(INITIAL_MARKETPLACE_ITEMS);
      } finally {
        setLoading(false);
      }
    };
    fetchMarketplaceItems();
  }, []);

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        if (selectedCity && selectedCity.trim() !== '') {
          const itemCity = item.city?.toLowerCase().trim() || '';
          const targetCity = selectedCity.toLowerCase().trim();
          if (!itemCity.includes(targetCity) && !targetCity.includes(itemCity)) return false;
        }
        if (selectedCategory === 'FreeStudy') {
          if (item.price !== 0 && !item.title.toLowerCase().includes('free')) return false;
        } else if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }
        if (selectedCondition !== 'All' && item.condition !== selectedCondition) return false;
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          if (
            !item.title.toLowerCase().includes(q) &&
            !item.description.toLowerCase().includes(q) &&
            !(item.area?.toLowerCase().includes(q) || false) &&
            !item.category.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        return b.createdAt - a.createdAt;
      });
  }, [items, selectedCity, selectedCategory, selectedCondition, searchQuery, sortBy]);

  const categories = [
    { label: 'All items', value: 'All' },
    { label: 'Free books', value: 'FreeStudy' },
    { label: 'Books & Notes', value: 'Books & Notes' },
    { label: 'Coolers & Fans', value: 'Coolers & Fans' },
    { label: 'Cycles & Bikes', value: 'Cycles & Bikes' },
    { label: 'Furniture', value: 'Study Furniture' },
    { label: 'Electronics', value: 'Electronics & Gadgets' },
    { label: 'Bedding', value: 'Mattress & Bedding' },
  ];

  const handleItemUpdated = (updatedItem: MarketplaceItem) => {
    setItems(prev => prev.map(it => (it.id === updatedItem.id ? updatedItem : it)));
    if (selectedItemForModal?.id === updatedItem.id) setSelectedItemForModal(updatedItem);
  };

  const handleItemDeleted = (itemId: string) => {
    setItems(prev => prev.filter(it => it.id !== itemId));
    setSelectedItemForModal(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1116] pb-24 md:pb-16">
      <SEOHead />

      {/* Editorial Top Bar */}
      <div className="bg-white dark:bg-[#11151C] border-b border-[#E5E7EB] dark:border-[#232933]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-6"
          >
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
                Student marketplace
              </h1>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Pre-owned books, study tables, coolers &amp; cycles directly from seniors.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <MagnifyingGlass size={16} weight="duotone" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-sm text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={openLocationModal}
                className="px-3.5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] flex items-center gap-1.5 cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
              >
                <MapPin size={14} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>{selectedCity || 'All cities'}</span>
              </button>

              <Link
                to="/sell-item"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus size={15} weight="bold" />
                <span>Sell / Donate</span>
              </Link>
            </div>
          </motion.div>

          {/* Animated Underline Category Tabs */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {categories.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`relative px-3.5 py-3 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] font-medium'
                    }`}
                  >
                    {cat.label}
                    {active && (
                      <motion.span
                        layoutId="market-cat-underline"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-2 pb-2 shrink-0">
              <div className="relative">
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  aria-label="Condition"
                  className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
                >
                  <option value="All" className="bg-white dark:bg-[#151921]">Any condition</option>
                  <option value="Like New" className="bg-white dark:bg-[#151921]">Like New</option>
                  <option value="Good Condition" className="bg-white dark:bg-[#151921]">Good Condition</option>
                  <option value="Fair / Usable" className="bg-white dark:bg-[#151921]">Fair / Usable</option>
                </select>
                <CaretDown size={12} weight="bold" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort"
                  className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
                >
                  <option value="newest" className="bg-white dark:bg-[#151921]">Newest</option>
                  <option value="price_asc" className="bg-white dark:bg-[#151921]">Low to high</option>
                  <option value="price_desc" className="bg-white dark:bg-[#151921]">High to low</option>
                </select>
                <CaretDown size={12} weight="bold" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {selectedCategory === 'FreeStudy' && (
          <div className="rounded-2xl bg-[#0B2A28] dark:bg-[#112022] text-white p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                Free books &amp; coaching notes exchange
              </h2>
              <p className="text-xs sm:text-sm text-white/75 mt-1">
                Study material donated by seniors at ₹0. Connect directly to arrange pickup.
              </p>
            </div>
            <Link
              to="/sell-item?type=free"
              className="px-5 py-2.5 rounded-full bg-white text-[#0F172A] hover:bg-[#5EEAD4] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Donate material
            </Link>
          </div>
        )}

        <div className="flex items-center justify-between mb-6 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <span className="tabular-nums">
            <strong className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">{filteredItems.length}</strong> items
            {selectedCity ? ` in ${selectedCity}` : ''}
          </span>
          {selectedCity && (
            <button
              type="button"
              onClick={() => setSelectedCity('')}
              className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
            >
              Show all cities
            </button>
          )}
        </div>

        {loading ? (
          <MarketplaceGridSkeleton count={8} />
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-9">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.03, 0.24), ease: EASE_OUT_EXPO }}
              >
                <MarketplaceCard item={item} onOpenDetails={setSelectedItemForModal} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <Storefront size={36} weight="duotone" className="text-[#94A3B8] dark:text-[#6B7280] mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              {selectedCity ? `No items in ${selectedCity}` : 'No marketplace items found'}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 max-w-md mx-auto">
              Clear the city filter or post the first listing in your area.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {selectedCity && (
                <button
                  type="button"
                  onClick={() => setSelectedCity('')}
                  className="px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-sm font-semibold cursor-pointer"
                >
                  Show all cities
                </button>
              )}
              <Link
                to="/sell-item"
                className="px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold"
              >
                Post an item
              </Link>
            </div>
          </div>
        )}
      </div>

      {selectedItemForModal && (
        <MarketplaceDetailModal
          item={selectedItemForModal}
          onClose={() => setSelectedItemForModal(null)}
          onItemUpdated={handleItemUpdated}
          onItemDeleted={handleItemDeleted}
        />
      )}
    </div>
  );
}
