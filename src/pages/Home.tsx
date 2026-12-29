import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import {
  MagnifyingGlass,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CaretRight,
  Calculator,
  Users,
  Storefront,
  Buildings,
  BookOpen,
  ForkKnife,
  GraduationCap,
} from '@phosphor-icons/react';
import { ListingCard } from '../components/ListingCard';
import { useLocationContext } from '../contexts/LocationContext';
import { Footer } from '../components/layout/Footer';
import { ListingsGridSkeleton } from '../components/common/SkeletonLoaders';
import { SEOHead } from '../components/common/SEOHead';
import { MEDIA_ASSETS } from '../lib/mediaAssets';
import {
  Reveal,
  StaggerGroup,
  StaggerItem,
  AnimatedCounter,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
} from '../components/ui/MotionPrimitives';

const HERO_CATEGORIES = [
  { id: '', label: 'All' },
  { id: 'PG', label: 'PGs' },
  { id: 'Library', label: 'Libraries' },
  { id: 'Mess', label: 'Mess' },
  { id: 'Coaching Institute', label: 'Coaching' },
];

const STUDENT_HUBS = [
  {
    city: 'Kota',
    state: 'Rajasthan',
    focus: 'JEE & NEET Preparation',
    areas: 'Landmark City · Rajiv Gandhi Nagar · Coral Park · Talwandi',
    avgBudget: '₹6,500 – ₹14,000/mo',
    count: '350+',
    summary: 'India’s coaching capital with walkable PG clusters, 24x7 AC study libraries and home-style mess subscriptions.',
    image: MEDIA_ASSETS.pgRoom,
  },
  {
    city: 'Delhi',
    state: 'Delhi NCR',
    focus: 'UPSC, SSC & DU Campuses',
    areas: 'Mukherjee Nagar · Old Rajinder Nagar · North Campus · Karol Bagh',
    avgBudget: '₹8,000 – ₹18,000/mo',
    count: '520+',
    summary: 'Dense student neighborhoods connected by metro lines, quiet reading halls and verified direct-owner flats.',
    image: MEDIA_ASSETS.studyLibrary,
  },
  {
    city: 'Patna',
    state: 'Bihar',
    focus: 'BPSC, Banking & Railways',
    areas: 'Boring Road · Kankarbagh · Bazar Samiti · Musallahpur',
    avgBudget: '₹4,000 – ₹9,500/mo',
    count: '280+',
    summary: 'Budget-friendly hostels, dedicated exam libraries and tiffin kitchens trusted by thousands of aspirants.',
    image: MEDIA_ASSETS.coachingHub,
  },
  {
    city: 'Bengaluru',
    state: 'Karnataka',
    focus: 'Engineering & Tech Colleges',
    areas: 'Koramangala · HSR Layout · BTM Layout · Marathahalli',
    avgBudget: '₹9,000 – ₹22,000/mo',
    count: '410+',
    summary: 'Modern co-living spaces and high-speed Wi-Fi PGs built for college students and tech bootcamp cohorts.',
    image: MEDIA_ASSETS.heroResidence,
  },
  {
    city: 'Sikar',
    state: 'Rajasthan',
    focus: 'Medical & Defence Academies',
    areas: 'Piprali Road · Nawalgarh Road · Palwas Road',
    avgBudget: '₹5,000 – ₹11,000/mo',
    count: '160+',
    summary: 'Fast-growing study hub with calm residential blocks, disciplined hostels and affordable monthly meal plans.',
    image: MEDIA_ASSETS.messDining,
  },
];

export default function Home() {
  const { userLocation, openLocationModal } = useLocationContext();
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activeHubIndex, setActiveHubIndex] = useState(0);
  const navigate = useNavigate();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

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
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Fetch timeout')), 5000)),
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
        category: selectedCategory || undefined,
      },
    });
  };

  const activeHub = STUDENT_HUBS[activeHubIndex] ?? STUDENT_HUBS[0]!;

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <SEOHead />

      {/* 1. Full-Bleed Cinematic Hero with Scroll Parallax + Integrated Search Dock */}
      <section ref={heroRef} className="relative pt-3 sm:pt-4 px-3 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
        <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] rounded-[28px] overflow-hidden bg-[#0E1116] flex flex-col justify-between shadow-floating">
          {/* Parallax Background Image */}
          <motion.img
            src={MEDIA_ASSETS.heroResidence}
            alt="Sunlit modern student study room and residence"
            style={{ y: heroImageY, scale: heroImageScale }}
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
            referrerPolicy="no-referrer"
          />

          {/* Refined Editorial Scrim (high contrast, zero neon) */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#081214]/92 via-[#0A1618]/50 to-[#0A1618]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081214]/70 via-transparent to-transparent" />

          {/* Top subtle city pill */}
          <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8">
            <motion.button
              type="button"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              onClick={openLocationModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/20 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <MapPin size={14} weight="duotone" className="text-[#5EEAD4]" />
              <span>{userLocation?.city ? `${userLocation.city}, India` : 'Select your city'}</span>
              <CaretRight size={13} weight="bold" className="opacity-75" />
            </motion.button>

            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="hidden sm:block text-xs font-medium tracking-[0.14em] uppercase text-white/75"
            >
              Zero-Brokerage Network
            </motion.p>
          </div>

          {/* Center-Left Editorial Headline & Floating Search Dock */}
          <motion.div
            style={{ opacity: heroTextOpacity }}
            className="relative z-10 px-6 sm:px-10 lg:px-14 pb-7 sm:pb-10 lg:pb-12 pt-16 sm:pt-20 space-y-6 sm:space-y-8"
          >
            <div className="max-w-2xl space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-[-0.03em] leading-[1.04] text-white text-balance"
              >
                Student living,
                <br />
                without the guesswork.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl"
              >
                Discover verified PGs, quiet study libraries, and daily mess plans across India’s top coaching hubs — directly from owners.
              </motion.p>
            </div>

            {/* Integrated Multi-Part Floating Search Dock */}
            <motion.form
              onSubmit={handleSearch}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="max-w-4xl"
            >
              {/* Category Segmented Tabs above Dock */}
              <div className="inline-flex items-center gap-1 p-1 rounded-t-2xl bg-black/35 backdrop-blur-md border border-b-0 border-white/15 overflow-x-auto max-w-full no-scrollbar">
                {HERO_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`relative px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active ? 'text-[#0E1116] font-semibold' : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-cat-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-xl bg-white"
                        />
                      )}
                      <span className="relative z-10">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Main Dock Body */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 p-2.5 rounded-b-2xl rounded-tr-2xl bg-white dark:bg-[#151921] shadow-floating border border-white/60 dark:border-[#232933]">
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="flex items-center gap-2.5 px-4 py-3 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-left transition-colors md:w-52 shrink-0 cursor-pointer"
                >
                  <MapPin size={17} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#6B7280]">
                      City
                    </span>
                    <span className="block text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                      {userLocation?.city || 'All Hubs'}
                    </span>
                  </div>
                </button>

                <div className="hidden md:block w-px h-8 bg-[#E5E7EB] dark:bg-[#232933]" />

                <div className="flex-1 flex items-center gap-2.5 px-4 py-2">
                  <MagnifyingGlass size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#6B7280]">
                      Area or landmark
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Try Landmark City, Mukherjee Nagar, Boring Road..."
                      className="w-full bg-transparent text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] dark:placeholder:text-[#6B7280] outline-none"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.form>
          </motion.div>
        </div>

        {/* Clean Typographic Metric Strip right beneath hero */}
        <Reveal delay={0.05} className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 pt-10 pb-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 border-b border-[#E5E7EB] dark:border-[#232933] pb-10">
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                <AnimatedCounter value={0} suffix="%" />
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Brokerage fee charged
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                <AnimatedCounter value={20} suffix="+" />
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Major student cities
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                <AnimatedCounter value={1700} suffix="+" />
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Neighborhoods mapped
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                Direct
              </p>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Owner calls &amp; in-app chat
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 2. Asymmetric Bento Grid — Browse Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E] dark:text-[#2DD4BF] mb-2">
              Curated Essentials
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
              Everything you need to settle in fast.
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors shrink-0 group"
          >
            <span>Browse all categories</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5 auto-rows-[240px] lg:auto-rows-[260px]">
          {/* Flagship Large Bento Card: PGs & Hostels */}
          <StaggerItem className="md:col-span-2 lg:col-span-6 lg:row-span-2">
            <Link
              to="/search?category=PG"
              className="group relative flex h-full w-full rounded-[24px] overflow-hidden bg-[#151921]"
            >
              <img
                src={MEDIA_ASSETS.pgRoom}
                alt="PGs and Hostels"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/25 to-transparent" />
              <div className="relative z-10 mt-auto p-6 sm:p-8 flex items-end justify-between w-full gap-4">
                <div className="space-y-1.5 max-w-md">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5EEAD4]">
                    <Buildings size={14} weight="duotone" />
                    From ₹4,500 / month
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    PGs &amp; Hostels
                  </h3>
                  <p className="text-sm text-white/80">
                    Single, twin &amp; triple sharing rooms with Wi-Fi, RO water, and transparent electricity rates.
                  </p>
                </div>
                <span className="h-11 w-11 rounded-full bg-white text-[#0F172A] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
          </StaggerItem>

          {/* Wide Right Top Card: Study Libraries */}
          <StaggerItem className="md:col-span-2 lg:col-span-6">
            <Link
              to="/search?category=Library"
              className="group relative flex h-full w-full rounded-[24px] overflow-hidden bg-[#151921]"
            >
              <img
                src={MEDIA_ASSETS.studyLibrary}
                alt="Study Libraries"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="relative z-10 mt-auto p-6 flex items-end justify-between w-full gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5EEAD4] mb-1">
                    <BookOpen size={14} weight="duotone" />
                    From ₹799 / month
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Quiet Study Libraries
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                    AC reading halls, dedicated desks &amp; personal lockers.
                  </p>
                </div>
                <span className="h-10 w-10 rounded-full bg-white/95 text-[#0F172A] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </StaggerItem>

          {/* Bottom Split 1: Mess & Tiffin */}
          <StaggerItem className="lg:col-span-3">
            <Link
              to="/search?category=Mess"
              className="group relative flex h-full w-full rounded-[24px] overflow-hidden bg-[#151921]"
            >
              <img
                src={MEDIA_ASSETS.messDining}
                alt="Mess and Tiffin"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="relative z-10 mt-auto p-5 w-full">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5EEAD4] mb-1">
                  <ForkKnife size={13} weight="duotone" />
                  From ₹2,400/mo
                </span>
                <h3 className="font-display text-lg font-bold text-white tracking-tight flex items-center justify-between">
                  <span>Mess &amp; Tiffin</span>
                  <ArrowUpRight className="w-4 h-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
              </div>
            </Link>
          </StaggerItem>

          {/* Bottom Split 2: Coaching Hubs */}
          <StaggerItem className="lg:col-span-3">
            <Link
              to="/search?category=Coaching%20Institute"
              className="group relative flex h-full w-full rounded-[24px] overflow-hidden bg-[#151921]"
            >
              <img
                src={MEDIA_ASSETS.coachingHub}
                alt="Coaching Hubs"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="relative z-10 mt-auto p-5 w-full">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5EEAD4] mb-1">
                  <GraduationCap size={13} weight="duotone" />
                  20+ hubs
                </span>
                <h3 className="font-display text-lg font-bold text-white tracking-tight flex items-center justify-between">
                  <span>Coaching Hubs</span>
                  <ArrowUpRight className="w-4 h-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
              </div>
            </Link>
          </StaggerItem>
        </StaggerGroup>
      </section>

      {/* 3. Featured & Nearby Listings (Horizontal Swipe on Mobile, Clean 3-Col Grid on Desktop) */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#11151C] border-y border-[#E5E7EB] dark:border-[#232933]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E] dark:text-[#2DD4BF] mb-2">
                Handpicked Listings
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
                {userLocation?.city ? `Top stays in ${userLocation.city}` : 'Featured across India'}
              </h2>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors shrink-0 group"
            >
              <span>Explore all places</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          {loading ? (
            <ListingsGridSkeleton count={3} />
          ) : featuredListings.length > 0 ? (
            <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
              {featuredListings.map((listing, idx) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24), ease: EASE_OUT_EXPO }}
                  className="w-[84vw] sm:w-[340px] md:w-auto shrink-0 snap-start"
                >
                  <ListingCard listing={listing} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <Buildings size={36} weight="duotone" className="mx-auto text-[#94A3B8] dark:text-[#6B7280]" />
              <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                No approved listings yet
              </h3>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-md mx-auto">
                Own a PG, hostel, mess or library? Publish it free and connect with students directly.
              </p>
              <Link
                to="/add-listing"
                className="mt-3 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors"
              >
                <span>List your property</span>
                <ArrowRight size={15} weight="bold" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. Interactive Student Hubs Explorer (Live City Switcher + Crossfading Editorial Preview) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F766E] dark:text-[#2DD4BF] mb-2">
              Student Hubs
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
              Explore by coaching city.
            </h2>
          </div>
          <Link
            to="/hubs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors shrink-0 group"
          >
            <span>See all hubs</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          {/* Interactive City Selector List */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-[#E5E7EB] dark:divide-[#232933] border-y border-[#E5E7EB] dark:border-[#232933]">
            {STUDENT_HUBS.map((hub, idx) => {
              const isActive = idx === activeHubIndex;
              return (
                <button
                  key={hub.city}
                  type="button"
                  onMouseEnter={() => setActiveHubIndex(idx)}
                  onClick={() => setActiveHubIndex(idx)}
                  className="relative py-5 px-4 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer group"
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-hub-bar"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                    />
                  )}
                  <div className="pl-2">
                    <div className="flex items-baseline gap-2.5">
                      <h3
                        className={`font-display text-xl sm:text-2xl font-bold tracking-tight transition-colors ${
                          isActive
                            ? 'text-[#0F172A] dark:text-[#F3F4F6]'
                            : 'text-[#64748B] dark:text-[#6B7280] group-hover:text-[#0F172A] dark:group-hover:text-[#F3F4F6]'
                        }`}
                      >
                        {hub.city}
                      </h3>
                      <span className="text-xs text-[#64748B] dark:text-[#6B7280]">
                        {hub.state}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 transition-colors ${
                        isActive ? 'text-[#0F766E] dark:text-[#2DD4BF] font-medium' : 'text-[#64748B] dark:text-[#6B7280]'
                      }`}
                    >
                      {hub.focus}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-semibold tabular-nums transition-colors ${
                      isActive ? 'text-[#0F172A] dark:text-[#F3F4F6]' : 'text-[#94A3B8] dark:text-[#6B7280]'
                    }`}
                  >
                    {hub.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Live Crossfading Visual Preview Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeHub.city}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="relative h-full min-h-[380px] sm:min-h-[420px] rounded-[24px] overflow-hidden bg-[#151921] shadow-elevated flex flex-col justify-end"
              >
                <img
                  src={activeHub.image}
                  alt={`${activeHub.city} student housing`}
                  className="absolute inset-0 w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

                <div className="relative z-10 p-6 sm:p-8 lg:p-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#5EEAD4] uppercase tracking-wider">
                        {activeHub.state} · {activeHub.count} listings
                      </p>
                      <h3 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mt-0.5">
                        {activeHub.city}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-white/90 bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full tabular-nums">
                      Avg {activeHub.avgBudget}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                    {activeHub.summary}
                  </p>

                  <p className="text-xs text-white/65">
                    {activeHub.areas}
                  </p>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('/search', { state: { city: activeHub.city } })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0F172A] hover:bg-[#5EEAD4] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>Explore {activeHub.city}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 5. Deep Teal Editorial Band: Student Ecosystem Tools */}
      <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <Reveal>
          <div className="rounded-[28px] overflow-hidden bg-[#0B2A28] dark:bg-[#112022] text-white grid grid-cols-1 lg:grid-cols-12 border border-[#134E4A]/40">
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-10">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5EEAD4]">
                  Student Toolkit
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-balance">
                  Built for the whole student journey.
                </h2>
                <p className="text-sm sm:text-base text-white/75 max-w-lg leading-relaxed">
                  Beyond finding a room, plan your monthly expenses, buy affordable gear from seniors, and match with compatible flatmates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Link
                  to="/marketplace"
                  className="group p-5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 transition-colors flex flex-col justify-between min-h-[140px]"
                >
                  <Storefront size={24} weight="duotone" className="text-[#5EEAD4]" />
                  <div className="mt-6">
                    <h3 className="font-display text-base font-semibold flex items-center justify-between">
                      <span>Marketplace</span>
                      <ArrowUpRight size={16} weight="bold" className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h3>
                    <p className="text-xs text-white/65 mt-1">Books, cycles &amp; desk gear</p>
                  </div>
                </Link>

                <Link
                  to="/roommates"
                  className="group p-5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 transition-colors flex flex-col justify-between min-h-[140px]"
                >
                  <Users size={24} weight="duotone" className="text-[#5EEAD4]" />
                  <div className="mt-6">
                    <h3 className="font-display text-base font-semibold flex items-center justify-between">
                      <span>Roommates</span>
                      <ArrowUpRight size={16} weight="bold" className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h3>
                    <p className="text-xs text-white/65 mt-1">Verified peer matching</p>
                  </div>
                </Link>

                <Link
                  to="/budget"
                  className="group p-5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 transition-colors flex flex-col justify-between min-h-[140px]"
                >
                  <Calculator size={24} weight="duotone" className="text-[#5EEAD4]" />
                  <div className="mt-6">
                    <h3 className="font-display text-base font-semibold flex items-center justify-between">
                      <span>Budget Plan</span>
                      <ArrowUpRight size={16} weight="bold" className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </h3>
                    <p className="text-xs text-white/65 mt-1">Estimate city costs</p>
                  </div>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full">
              <img
                src={MEDIA_ASSETS.marketplaceEssentials}
                alt="Student books, lamp and study essentials"
                loading="lazy"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0B2A28]/70 via-transparent to-transparent" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. Minimal Editorial 3-Step Flow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-[#E5E7EB] dark:border-[#232933] pt-14">
            {[
              {
                num: '01',
                title: 'Search your hub',
                desc: 'Filter PGs, libraries, and mess plans by neighborhood, monthly rent, and amenities.',
              },
              {
                num: '02',
                title: 'Connect directly',
                desc: 'Message or call owners straight from the listing with zero broker interference.',
              },
              {
                num: '03',
                title: 'Move in prepared',
                desc: 'Compare costs with the budget planner and pick up used study essentials nearby.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-3">
                <span className="font-display text-xs font-semibold tracking-[0.16em] text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed max-w-sm">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <Footer />
    </div>
  );
}
