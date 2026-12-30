import { useState, useEffect } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import {
  MagnifyingGlass,
  MapPin,
  X,
  NavigationArrow,
  CircleNotch,
  SlidersHorizontal,
  CaretDown,
} from '@phosphor-icons/react';
import { useLocation, Link } from 'react-router-dom';
import { ListingCard } from '../components/ListingCard';
import { useLocationContext } from '../contexts/LocationContext';
import { ListingsGridSkeleton } from '../components/common/SkeletonLoaders';
import { SEOHead } from '../components/common/SEOHead';
import { ALL_CITIES } from '../lib/constants';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/ui/MotionPrimitives';

const safeStr = (val: unknown): string => (typeof val === 'string' ? val : '');

const normalizeCitySlug = (raw: unknown): string => {
  const cleaned = safeStr(raw).trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned === 'delhi-ncr' || cleaned === 'delhi' || cleaned === 'new-delhi') return 'New Delhi';
  const match = ALL_CITIES.find((c) => c.toLowerCase() === cleaned || c.toLowerCase().replace(/\s+/g, '-') === cleaned);
  return match || safeStr(raw).replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
};

export default function Search() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const { userLocation, openLocationModal, requestLiveLocation, isLoadingLocation } = useLocationContext();

  const navState = (location.state && typeof location.state === 'object' ? location.state : null) as {
    city?: unknown;
    query?: unknown;
    category?: unknown;
  } | null;
  const searchParams = new URLSearchParams(location.search || '');
  const rawCityParam = safeStr(navState?.city) || safeStr(searchParams.get('city'));
  const initialQuery = safeStr(navState?.query) || safeStr(searchParams.get('q'));
  const initialCategory = safeStr(navState?.category) || safeStr(searchParams.get('category'));
  const initialCity = rawCityParam ? normalizeCitySlug(rawCityParam) : safeStr(userLocation?.city);

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [sortBy, setSortBy] = useState<'recent' | 'price_asc' | 'price_desc'>('recent');

  // Sync when navigating between footer / hub city links
  useEffect(() => {
    const params = new URLSearchParams(location.search || '');
    const stateObj = (location.state && typeof location.state === 'object' ? location.state : null) as {
      city?: unknown;
      query?: unknown;
      category?: unknown;
    } | null;
    const paramCity = safeStr(stateObj?.city) || params.get('city');
    const paramCat = safeStr(stateObj?.category) || params.get('category');
    const paramQ = safeStr(stateObj?.query) || params.get('q');
    if (paramCity) setSelectedCity(normalizeCitySlug(paramCity));
    if (paramCat !== null && paramCat !== undefined) setSelectedCategory(paramCat);
    if (paramQ !== null && paramQ !== undefined) setSearchTerm(paramQ);
  }, [location.search, location.state]);

  useEffect(() => {
    let isMounted = true;
    const fetchListings = async () => {
      try {
        const q = query(collection(db, 'listings'), where('status', '==', 'approved'));
        const snapshot = await Promise.race([
          getDocs(q),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Fetch timeout')), 5000)),
        ]);
        if (!isMounted) return;
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
        data.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
        setListings(data);
      } catch (error) {
        console.warn('Notice: Search listings fetch delayed or offline:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchListings();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredListings = (Array.isArray(listings) ? listings : [])
    .filter((listing) => {
      if (!listing || typeof listing !== 'object') return false;
      const q = safeStr(searchTerm).toLowerCase().trim();
      const title = safeStr(listing.title).toLowerCase();
      const desc = safeStr(listing.description).toLowerCase();
      const addr = safeStr(listing.address).toLowerCase();
      const category = safeStr(listing.category).toLowerCase().trim();
      const city = safeStr(listing.city).toLowerCase().trim();
      const targetCat = safeStr(selectedCategory).toLowerCase().trim();
      const targetCity = safeStr(selectedCity).toLowerCase().trim();

      const matchesSearch = !q || title.includes(q) || desc.includes(q) || addr.includes(q);
      const matchesCategory =
        targetCat && targetCat !== 'all'
          ? category === targetCat || category.includes(targetCat)
          : true;
      const matchesCity =
        targetCity && targetCity !== 'all'
          ? (city.length > 0 && (city.includes(targetCity) || targetCity.includes(city)))
          : true;
      return matchesSearch && matchesCategory && matchesCity;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sortBy === 'price_desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

  const quickCategories = [
    { id: '', label: 'All stays & services' },
    { id: 'PG', label: 'PGs' },
    { id: 'Hostel', label: 'Hostels' },
    { id: 'Library', label: 'Libraries' },
    { id: 'Mess', label: 'Mess & Tiffin' },
    { id: 'Coaching Institute', label: 'Coaching' },
    { id: 'Study Room', label: 'Study Rooms' },
  ];

  const hasFilters = Boolean(searchTerm || selectedCategory || selectedCity);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1116] pb-24 md:pb-16">
      <SEOHead />

      {/* Top Editorial Search Bar */}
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
                {selectedCity ? `Explore ${selectedCity}` : 'Explore all hubs'}
              </h1>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 tabular-nums">
                {filteredListings.length} verified {filteredListings.length === 1 ? 'listing' : 'listings'} available directly from owners
              </p>
            </div>

            {/* Integrated Airbnb-Style Pill Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl sm:rounded-full bg-[#F8F9FB] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-xs w-full lg:w-auto lg:min-w-[540px]">
              <div className="relative flex-1 flex items-center px-3">
                <MagnifyingGlass size={16} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF] shrink-0 mr-2" />
                <input
                  type="text"
                  placeholder="Area, PG or library name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent py-2 text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] dark:placeholder:text-[#6B7280] outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] cursor-pointer p-1"
                    aria-label="Clear search"
                  >
                    <X size={14} weight="bold" />
                  </button>
                )}
              </div>

              <div className="hidden sm:block w-px h-6 bg-[#E5E7EB] dark:bg-[#232933]" />

              <div className="relative sm:max-w-[165px]">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  aria-label="Filter by city"
                  className="w-full appearance-none pl-3 pr-7 py-2 bg-transparent text-sm font-medium text-[#111827] dark:text-[#F3F4F6] focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#151921]">All cities</option>
                  {ALL_CITIES.map((city) => (
                    <option key={city} value={city} className="bg-white dark:bg-[#151921]">
                      {city}
                    </option>
                  ))}
                </select>
                <CaretDown size={12} weight="bold" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              </div>

              <button
                type="button"
                onClick={() => (!userLocation ? requestLiveLocation(false) : openLocationModal())}
                disabled={isLoadingLocation}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl sm:rounded-full bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:!text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isLoadingLocation ? (
                  <CircleNotch size={14} weight="bold" className="animate-spin text-current" />
                ) : !userLocation ? (
                  <NavigationArrow size={14} weight="fill" className="text-current" />
                ) : (
                  <MapPin size={14} weight="fill" className="text-current" />
                )}
                <span className="text-current">{!userLocation ? 'Near me' : 'Change city'}</span>
              </button>
            </div>
          </motion.div>

          {/* Animated Underline Category Tabs */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {quickCategories.map((cat) => {
                const active = selectedCategory.toLowerCase() === cat.id.toLowerCase();
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`relative px-3.5 py-3 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] font-medium'
                    }`}
                  >
                    {cat.label}
                    {active && (
                      <motion.span
                        layoutId="search-cat-underline"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-2 pb-2 shrink-0">
              <SlidersHorizontal size={15} weight="duotone" className="text-[#6B7280] dark:text-[#9CA3AF]" />
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'price_asc' | 'price_desc')}
                  aria-label="Sort listings"
                  className="appearance-none pl-2 pr-6 py-1 text-xs font-semibold bg-transparent text-[#374151] dark:text-[#D1D5DB] focus:outline-none cursor-pointer"
                >
                  <option value="recent" className="bg-white dark:bg-[#151921]">Newest first</option>
                  <option value="price_asc" className="bg-white dark:bg-[#151921]">Price: Low to high</option>
                  <option value="price_desc" className="bg-white dark:bg-[#151921]">Price: High to low</option>
                </select>
                <CaretDown size={11} weight="bold" className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Canvas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {hasFilters && (
          <div className="flex items-center justify-between mb-6 text-xs">
            <span className="text-[#64748B] dark:text-[#9CA3AF]">
              Showing filtered results
              {selectedCategory ? ` · ${selectedCategory}` : ''}
              {selectedCity ? ` · ${selectedCity}` : ''}
              {searchTerm ? ` · “${searchTerm}”` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedCity('');
              }}
              className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
            >
              Reset all
            </button>
          </div>
        )}

        {loading ? (
          <ListingsGridSkeleton count={6} />
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {filteredListings.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.035, 0.25), ease: EASE_OUT_EXPO }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <MagnifyingGlass size={36} weight="duotone" className="text-[#94A3B8] dark:text-[#6B7280] mx-auto mb-3" />
            <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              {selectedCity ? `No listings in ${selectedCity} yet` : 'No matching places found'}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-md mx-auto mt-1.5">
              {selectedCity
                ? 'Clear the city filter to browse verified PGs, libraries, and mess services across other student hubs.'
                : 'Try adjusting your keywords or clearing active filters.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {selectedCity && (
                <button
                  type="button"
                  onClick={() => setSelectedCity('')}
                  className="px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:!text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Show all cities
                </button>
              )}
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('');
                    setSelectedCity('');
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#1C222D] text-[#111827] dark:text-[#F3F4F6] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              )}
              <Link
                to="/add-listing"
                className="px-4 py-2 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
              >
                Be the first to list
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
