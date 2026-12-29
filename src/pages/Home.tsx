import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { Search, ArrowRight, MapPin } from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { useLocationContext } from '../contexts/LocationContext';
import { Footer } from '../components/layout/Footer';
import { ListingsGridSkeleton } from '../components/common/SkeletonLoaders';
import { SEOHead } from '../components/common/SEOHead';
import { MEDIA_ASSETS } from '../lib/mediaAssets';

export default function Home() {
  const { userLocation, openLocationModal } = useLocationContext();
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchListings = async () => {
      setLoading(true);
      try {
        const approvedQ = query(
          collection(db, 'listings'),
          where('status', '==', 'approved')
        );
        const snapshot = await Promise.race([
          getDocs(approvedQ),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Fetch timeout')), 5000))
        ]);
        if (!isMounted) return;
        const allApproved = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
        allApproved.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAllListings(allApproved);
      } catch (error) {
        console.warn('Notice: Initial listing fetch delayed or offline:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      isMounted = false;
    };
  }, []);

  const featuredListings = useMemo(() => {
    if (!userLocation?.city) {
      const feat = allListings.filter(l => l.featured);
      return feat.length > 0 ? feat.slice(0, 6) : allListings.slice(0, 6);
    }
    const cityKey = userLocation.city.toLowerCase().trim();
    const localFeat = allListings.filter(l => l.featured && l.city?.toLowerCase().trim() === cityKey);
    const otherFeat = allListings.filter(l => l.featured && l.city?.toLowerCase().trim() !== cityKey);
    const combined = [...localFeat, ...otherFeat];
    if (combined.length >= 3) return combined.slice(0, 6);
    const localAll = allListings.filter(l => l.city?.toLowerCase().trim() === cityKey);
    const rest = allListings.filter(l => l.city?.toLowerCase().trim() !== cityKey);
    return [...localAll, ...rest].slice(0, 6);
  }, [allListings, userLocation?.city]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/search', {
      state: {
        query: searchQuery.trim() || undefined,
        city: userLocation?.city || '',
      },
    });
  };

  const categories = [
    {
      name: 'PG',
      title: 'PGs & Hostels',
      description: 'Single, twin and triple sharing with Wi-Fi, laundry and meals.',
      price: 'From ₹4,500/mo',
      image: MEDIA_ASSETS.pgRoom,
    },
    {
      name: 'Library',
      title: 'Study Libraries',
      description: 'Quiet AC reading halls, dedicated desks and personal lockers.',
      price: 'From ₹799/mo',
      image: MEDIA_ASSETS.studyLibrary,
    },
    {
      name: 'Mess',
      title: 'Mess & Tiffin',
      description: 'Home-style daily veg and non-veg meal subscriptions near hubs.',
      price: 'From ₹2,400/mo',
      image: MEDIA_ASSETS.messDining,
    },
    {
      name: 'Coaching Institute',
      title: 'Coaching Hubs',
      description: 'Explore stays and libraries around major NEET, JEE and UPSC centers.',
      price: '20+ hubs',
      image: MEDIA_ASSETS.coachingHub,
    },
  ];

  const studentHubs = [
    {
      city: 'Kota',
      state: 'Rajasthan',
      focus: 'JEE & NEET',
      areas: 'Landmark City, Rajiv Gandhi Nagar, Coral Park',
      count: '350+',
    },
    {
      city: 'Delhi',
      state: 'NCR',
      focus: 'UPSC & DU',
      areas: 'Mukherjee Nagar, North Campus, Karol Bagh',
      count: '520+',
    },
    {
      city: 'Patna',
      state: 'Bihar',
      focus: 'BPSC & Govt Exams',
      areas: 'Boring Road, Kankarbagh, Bazar Samiti',
      count: '280+',
    },
    {
      city: 'Bengaluru',
      state: 'Karnataka',
      focus: 'Tech & Colleges',
      areas: 'Koramangala, HSR Layout, BTM Layout',
      count: '410+',
    },
  ];

  return (
    <div className="min-h-screen">
      <SEOHead />

      {/* 1. Split Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs sm:text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              Zero-brokerage student housing network · India
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-[#0F172A] dark:text-[#F3F4F6] text-balance">
              Find trusted student stays, libraries and food.
            </h1>

            <p className="text-base sm:text-lg text-[#475569] dark:text-[#9CA3AF] leading-relaxed max-w-xl">
              Compare verified PGs, quiet reading rooms and home-style mess services directly with owners — no broker commission.
            </p>

            {/* Clean unified search bar */}
            <form onSubmit={handleSearch} className="pt-1">
              <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] shadow-sm dark:shadow-none focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] transition-colors">
                <div className="relative flex-1 flex items-center">
                  <Search className="h-4 w-4 text-[#64748B] dark:text-[#9CA3AF] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search PG, library or mess${userLocation?.city ? ` in ${userLocation.city}` : ''}`}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] dark:placeholder:text-[#6B7280] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Search</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Quiet inline shortcuts */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF]">
              <span>Popular:</span>
              {['Kota', 'Delhi', 'Patna', 'Sikar'].map((city, i) => (
                <React.Fragment key={city}>
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => navigate('/search', { state: { city } })}
                    className="text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] font-medium transition-colors cursor-pointer"
                  >
                    {city}
                  </button>
                </React.Fragment>
              ))}
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-1 text-[#0F766E] dark:text-[#2DD4BF] font-medium hover:underline cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" />
                {userLocation?.city || 'Choose city'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[420px] w-full rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D]">
              <img
                src={MEDIA_ASSETS.heroResidence}
                alt="Sunlit modern student study room and bed"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column trust strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-[#E5E7EB] dark:border-[#232933] py-6">
          <div>
            <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">0%</p>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Brokerage fee to students</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">20+</p>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Major Indian coaching hubs</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">Direct</p>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Owner chat &amp; phone details</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">Verified</p>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Clear pricing &amp; amenities</p>
          </div>
        </div>
      </section>

      {/* 2. Browse by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              Browse by category
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Everything required to settle into a new student city.
            </p>
          </div>
          <Link
            to="/search"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap shrink-0"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/search?category=${encodeURIComponent(cat.name)}`}
              className="group flex flex-col rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden transition-all duration-150 hover:border-[#CBD5E1] dark:hover:border-[#323B49] hover:shadow-md dark:hover:shadow-none"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#1C222D]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
                  {cat.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 line-clamp-2 flex-1">
                  {cat.description}
                </p>
                <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-3 tabular-nums">
                  {cat.price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured & Recent Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              {userLocation?.city ? `Places near ${userLocation.city}` : 'Featured listings'}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Recently listed PGs, libraries and mess services approved on Studolink.
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap shrink-0"
          >
            Explore all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ListingsGridSkeleton count={3} />
        ) : featuredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-10 text-center">
            <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              No listings found yet
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 max-w-md mx-auto">
              Own a PG, hostel, mess or library? List it for free and reach students directly.
            </p>
            <Link
              to="/add-listing"
              className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors"
            >
              List your property
            </Link>
          </div>
        )}
      </section>

      {/* 4. Major Student Hubs (Clean typographic architectural cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              Explore student hubs
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Jump straight to popular coaching and university neighborhoods.
            </p>
          </div>
          <Link
            to="/hubs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap shrink-0"
          >
            All cities
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {studentHubs.map((hub) => (
            <button
              key={hub.city}
              type="button"
              onClick={() => navigate('/search', { state: { city: hub.city } })}
              className="text-left group rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer flex flex-col justify-between min-h-[156px]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
                    {hub.city}
                  </h3>
                  <span className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                    {hub.count}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                  {hub.state} · {hub.focus}
                </p>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-5 leading-relaxed">
                {hub.areas}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Secondary Spotlight: Marketplace & Planning Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden">
          <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              Marketplace · Roommates · Budget Planner
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] text-balance">
              Save money on books, furniture and monthly living costs.
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CA3AF] max-w-lg leading-relaxed">
              Buy second-hand study gear from seniors, estimate your realistic city budget, or match with compatible roommates before moving in.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors"
              >
                Open Marketplace
              </Link>
              <Link
                to="/budget"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#CBD5E1] dark:hover:border-[#323B49] text-sm font-semibold transition-colors"
              >
                Budget Calculator
              </Link>
              <Link
                to="/roommates"
                className="inline-flex items-center justify-center px-3 py-2.5 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
              >
                Find roommates
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[240px] lg:min-h-[320px] bg-[#F1F5F9] dark:bg-[#1C222D]">
            <img
              src={MEDIA_ASSETS.marketplaceEssentials}
              alt="Neatly arranged student textbooks, desk lamp and wooden chair"
              loading="lazy"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
