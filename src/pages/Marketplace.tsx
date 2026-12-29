import { useState, useEffect, useMemo } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MarketplaceItem } from '../types';
import { INITIAL_MARKETPLACE_ITEMS } from '../lib/marketplaceData';
import { MarketplaceCard } from '../components/marketplace/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/marketplace/MarketplaceDetailModal';
import { MarketplaceGridSkeleton } from '../components/common/SkeletonLoaders';
import { useLocationContext } from '../contexts/LocationContext';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Search, Plus, MapPin, X } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';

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
    { label: 'Free books & notes', value: 'FreeStudy' },
    { label: 'Books & Notes', value: 'Books & Notes' },
    { label: 'Coolers & Fans', value: 'Coolers & Fans' },
    { label: 'Cycles & Bikes', value: 'Cycles & Bikes' },
    { label: 'Study Furniture', value: 'Study Furniture' },
    { label: 'Electronics', value: 'Electronics & Gadgets' },
    { label: 'Mattress & Bedding', value: 'Mattress & Bedding' },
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 mb-20 md:mb-12">
      <SEOHead />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            Student marketplace
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            Buy and sell used books, study tables, coolers and cycles directly with students.
          </p>
        </div>
        <Link
          to="/sell-item"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post an item</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books, coolers, cycles, study tables..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openLocationModal}
              className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5 cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>{selectedCity || 'All cities'}</span>
            </button>

            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity('')}
                className="px-2.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] text-xs font-medium text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] cursor-pointer"
              >
                Clear city
              </button>
            )}

            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
            >
              <option value="All">All conditions</option>
              <option value="Like New">Like New</option>
              <option value="Good Condition">Good Condition</option>
              <option value="Fair / Usable">Fair / Usable</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
              className="px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-[#F1F5F9] dark:border-[#232933]">
          {categories.map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116] font-semibold'
                    : 'bg-[#F8F9FB] dark:bg-[#1C222D] border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free Study Material Callout */}
      {selectedCategory === 'FreeStudy' && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/25 bg-emerald-50 dark:bg-emerald-500/10 p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
              Free books &amp; coaching notes exchange
            </h2>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
              Study material donated by seniors at ₹0. Message the student directly to arrange pickup.
            </p>
          </div>
          <Link
            to="/sell-item?type=free"
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-[#0E1116] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Donate material
          </Link>
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between mb-5 text-sm text-[#64748B] dark:text-[#9CA3AF]">
        <span className="tabular-nums">
          <strong className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">{filteredItems.length}</strong> items
          {selectedCity ? ` in ${selectedCity}` : ''}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <MarketplaceGridSkeleton count={8} />
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <MarketplaceCard key={item.id} item={item} onOpenDetails={setSelectedItemForModal} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#323B49] bg-white dark:bg-[#151921] p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] text-[#64748B] dark:text-[#9CA3AF] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            {selectedCity ? `No items in ${selectedCity}` : 'No marketplace items found'}
          </h3>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 max-w-md mx-auto">
            Try clearing the city filter or post the first listing in your area.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity('')}
                className="px-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-sm font-semibold cursor-pointer"
              >
                Show all cities
              </button>
            )}
            <Link
              to="/sell-item"
              className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold"
            >
              Post an item
            </Link>
          </div>
        </div>
      )}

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
