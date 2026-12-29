import { useState, useEffect } from 'react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { Search as SearchIcon, MapPin, X, Navigation, Loader2 } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { ListingCard } from '../components/ListingCard';
import { useLocationContext } from '../contexts/LocationContext';
import { ListingsGridSkeleton } from '../components/common/SkeletonLoaders';
import { SEOHead } from '../components/common/SEOHead';
import { CATEGORIES, ALL_CITIES } from '../lib/constants';

export default function Search() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const { userLocation, openLocationModal, requestLiveLocation, isLoadingLocation } = useLocationContext();

  const searchParams = new URLSearchParams(location.search);
  const initialQuery = location.state?.query || searchParams.get('q') || '';
  const initialCategory = location.state?.category || searchParams.get('category') || '';
  const initialCity = location.state?.city || searchParams.get('city') || userLocation?.city || '';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCity, setSelectedCity] = useState(initialCity);

  useEffect(() => {
    if (!location.state?.city && !searchParams.get('city') && userLocation?.city && !selectedCity) {
      setSelectedCity(userLocation.city);
    }
  }, [userLocation?.city, location.state?.city]);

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
        data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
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

  const filteredListings = listings.filter((listing) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      listing.title.toLowerCase().includes(q) ||
      (listing.description && listing.description.toLowerCase().includes(q)) ||
      (listing.address && listing.address.toLowerCase().includes(q));
    const matchesCategory =
      selectedCategory && selectedCategory !== 'All'
        ? listing.category?.toLowerCase().trim() === selectedCategory.toLowerCase().trim() ||
          listing.category?.toLowerCase().trim().includes(selectedCategory.toLowerCase().trim())
        : true;
    const matchesCity =
      selectedCity && selectedCity !== 'All' && selectedCity.trim() !== ''
        ? listing.city?.toLowerCase().trim().includes(selectedCity.toLowerCase().trim()) ||
          selectedCity.toLowerCase().trim().includes(listing.city?.toLowerCase().trim() || '')
        : true;
    return matchesSearch && matchesCategory && matchesCity;
  });

  const quickCategories = ['PG', 'Hostel', 'Library', 'Mess', 'Coaching Institute', 'Study Room'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 mb-20 md:mb-12">
      <SEOHead />

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            Explore services
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            Verified PGs, hostels, reading libraries, mess and coaching centers across India.
          </p>
        </div>
        <p className="text-sm font-medium text-[#475569] dark:text-[#9CA3AF] tabular-nums shrink-0">
          {filteredListings.length} {filteredListings.length === 1 ? 'listing' : 'listings'}
          {selectedCity ? ` in ${selectedCity}` : ''}
        </p>
      </div>

      {/* Clean Filter Panel */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="relative md:col-span-5">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] dark:text-[#9CA3AF]" />
            <input
              type="text"
              placeholder="Search PG, area, library or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Select */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* City Select */}
          <div className="md:col-span-2">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
            >
              <option value="">All cities</option>
              {ALL_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* GPS / City Button */}
          <div className="md:col-span-2">
            {!userLocation ? (
              <button
                type="button"
                onClick={() => requestLiveLocation(false)}
                disabled={isLoadingLocation}
                className="w-full h-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isLoadingLocation ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />}
                <span>Use GPS</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openLocationModal}
                className="w-full h-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Choose city</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Segmented Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pt-3 border-t border-[#F1F5F9] dark:border-[#232933]">
          {quickCategories.map((chip) => {
            const active = selectedCategory.toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setSelectedCategory(active ? '' : chip)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116] font-semibold'
                    : 'bg-[#F8F9FB] dark:bg-[#1C222D] border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {chip}
              </button>
            );
          })}
          {(searchTerm || selectedCategory || selectedCity) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedCity('');
              }}
              className="ml-auto text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <ListingsGridSkeleton count={6} />
      ) : filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#323B49] bg-white dark:bg-[#151921] p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] text-[#64748B] dark:text-[#9CA3AF] flex items-center justify-center mx-auto mb-4">
            <SearchIcon className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            {selectedCity ? `No listings in ${selectedCity}` : 'No listings found'}
          </h3>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-md mx-auto mt-1.5">
            {selectedCity
              ? `Try clearing the city filter to browse verified places across other student hubs.`
              : 'Try broadening your search terms or clearing active filters.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity('')}
                className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer"
              >
                Show all cities
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedCity('');
              }}
              className="px-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-sm font-semibold transition-colors cursor-pointer"
            >
              Clear filters
            </button>
            <Link
              to="/add-listing"
              className="px-4 py-2 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
            >
              List a property
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
