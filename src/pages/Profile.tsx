import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing, MarketplaceItem } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  SignOut,
  GearSix,
  Buildings,
  MapPin,
  BookmarkSimple,
  Storefront,
  Calculator,
  SealCheck,
  ShieldCheck,
  CaretRight,
  Plus,
  ArrowRight,
  Scales,
  WarningCircle,
  ChatCircleDots,
  PhoneCall,
  CheckCircle,
  Circle,
  Bed,
  Gift,
  FirstAid,
} from '@phosphor-icons/react';
import { useLocationContext } from '../contexts/LocationContext';
import { ProfileRoommateSection } from '../components/profile/ProfileRoommateSection';
import { ProfileFreeNotesSection } from '../components/profile/ProfileFreeNotesSection';
import { ProfileEmergencySection } from '../components/profile/ProfileEmergencySection';
import { UserAvatar } from '../components/common/UserAvatar';
import { VerifiedStudentBadge } from '../components/common/TrustBadge';
import { StudentVerificationModal } from '../components/profile/StudentVerificationModal';
import { ListingCard } from '../components/ListingCard';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/ui/MotionPrimitives';

type ProfileTab = 'overview' | 'saved' | 'listings' | 'roommate' | 'books' | 'safety';

export default function Profile() {
  const { currentUser, userProfile, logout } = useAuth();
  const { userLocation, openLocationModal } = useLocationContext();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [savedListings, setSavedListings] = useState<Listing[]>([]);
  const [myMarketplaceItems, setMyMarketplaceItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser) return;

      try {
        try {
          const qMy = query(collection(db, 'listings'), where('authorId', '==', currentUser.uid));
          const snapshotMy = await getDocs(qMy);
          const dataMy = snapshotMy.docs.map(d => ({ id: d.id, ...d.data() } as Listing));
          dataMy.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setMyListings(dataMy);
        } catch (listingErr) {
          console.warn('Could not load user hosted listings:', listingErr);
        }

        try {
          const qMarket = query(collection(db, 'marketplace_items'), where('sellerId', '==', currentUser.uid));
          const snapMarket = await getDocs(qMarket);
          const marketData = snapMarket.docs.map(d => ({ id: d.id, ...d.data() } as MarketplaceItem));
          marketData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setMyMarketplaceItems(marketData);
        } catch (mErr) {
          console.warn('Could not load user marketplace items:', mErr);
        }

        if (userProfile?.savedListings && userProfile.savedListings.length > 0) {
          try {
            const savedDocs = await Promise.all(
              userProfile.savedListings.map(async (savedId) => {
                try {
                  const docSnap = await getDoc(doc(db, 'listings', savedId));
                  if (docSnap.exists()) {
                    const data = { id: docSnap.id, ...docSnap.data() } as Listing;
                    if (data.status === 'approved' || data.authorId === currentUser.uid) {
                      return data;
                    }
                  }
                } catch {}
                return null;
              })
            );
            setSavedListings(savedDocs.filter((l): l is Listing => l !== null));
          } catch {
            setSavedListings([]);
          }
        } else {
          setSavedListings([]);
        }
      } catch (error) {
        console.warn('Notice: Non-critical profile data loading issue:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [currentUser, userProfile?.savedListings]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const completionSteps = useMemo(() => {
    if (!currentUser) return [];
    return [
      { label: 'Account created', done: true },
      { label: 'Display name added', done: Boolean(userProfile?.name || currentUser.displayName) },
      { label: 'Profile photo uploaded', done: Boolean(userProfile?.photoURL || currentUser.photoURL) },
      { label: 'Phone number saved', done: Boolean(userProfile?.phone) },
      { label: 'Student ID verified', done: Boolean(userProfile?.isStudentVerified) },
    ];
  }, [currentUser, userProfile]);

  const completionPercent = useMemo(() => {
    if (!completionSteps.length) return 0;
    const done = completionSteps.filter((s) => s.done).length;
    return Math.round((done / completionSteps.length) * 100);
  }, [completionSteps]);

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 bg-[#F8F9FB] dark:bg-[#0E1116]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="text-center max-w-sm w-full space-y-5"
        >
          <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 flex items-center justify-center mx-auto text-[#0F766E] dark:text-[#2DD4BF]">
            <User size={28} weight="duotone" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
              Sign in to your account
            </h1>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
              Access your Digital Student ID, saved PGs, marketplace listings, roommate profile, and emergency contacts.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center w-full py-3 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
          >
            Sign in or create account
          </Link>
        </motion.div>
      </div>
    );
  }

  const pendingCount = myListings.filter(l => l.status === 'pending').length;
  const memberYear = userProfile?.createdAt
    ? new Date(userProfile.createdAt).getFullYear()
    : currentUser.metadata?.creationTime
      ? new Date(currentUser.metadata.creationTime).getFullYear()
      : new Date().getFullYear();

  const cityLabel = userLocation
    ? `${userLocation.city}${userLocation.state ? `, ${userLocation.state}` : ''}`
    : userProfile?.city || 'Kota';

  const roleLabel =
    userProfile?.role === 'admin'
      ? 'Administrator'
      : userProfile?.role === 'contributor'
        ? 'Host / Contributor'
        : 'Student Member';

  const tabs: { id: ProfileTab; label: string; count?: number; icon: React.ComponentType<any> }[] = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'saved', label: 'Saved', count: savedListings.length, icon: BookmarkSimple },
    { id: 'listings', label: 'My Listings', count: myListings.length, icon: Buildings },
    { id: 'roommate', label: 'Roommate', icon: Bed },
    { id: 'books', label: 'Free Books', icon: Gift },
    { id: 'safety', label: 'Safety & SOS', icon: FirstAid },
  ];

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPercent / 100);

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-20">

        {/* 1. Digital Student Membership Pass (Apple Wallet × Airbnb Editorial Style) */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="relative overflow-hidden rounded-[28px] bg-[#0B2222] dark:bg-[#121C1E] text-white shadow-floating"
        >
          {/* Subtle architectural top light hairline & tonal wash (no neon blobs) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0F766E]/35 via-transparent to-black/35" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/15" />

          <div className="relative z-10 p-6 sm:p-8 lg:p-9">
            {/* Top row of pass */}
            <div className="flex items-center justify-between gap-4 mb-7">
              <div className="flex items-center gap-2 text-xs text-white/70 font-medium">
                <span className="font-display font-semibold tracking-[-0.01em] text-white">Studolink Pass</span>
                <span aria-hidden="true">·</span>
                <span>{roleLabel}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Link
                  to="/settings"
                  aria-label="Account settings"
                  title="Settings"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/18 text-white text-xs font-medium transition-colors"
                >
                  <GearSix size={15} weight="duotone" />
                  <span className="hidden sm:inline">Settings</span>
                </Link>
              </div>
            </div>

            {/* Identity Row with Circular Profile Completion Ring */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5 min-w-0">
                <div className="relative w-[94px] h-[94px] shrink-0 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 94 94" aria-hidden="true">
                    <circle
                      cx="47"
                      cy="47"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="3"
                    />
                    <motion.circle
                      cx="47"
                      cy="47"
                      r={ringRadius}
                      fill="none"
                      stroke="#5EEAD4"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      initial={{ strokeDashoffset: ringCircumference }}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.15 }}
                    />
                  </svg>
                  <UserAvatar
                    photoURL={userProfile?.photoURL || currentUser?.photoURL}
                    name={userProfile?.name || currentUser?.displayName}
                    email={userProfile?.email || currentUser?.email}
                    size="xl"
                    className="w-[78px] h-[78px] border-0 bg-white/10 text-white"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-white truncate">
                      {userProfile?.name || currentUser.displayName || 'Student User'}
                    </h1>
                    {userProfile?.isStudentVerified && (
                      <SealCheck size={22} weight="fill" className="text-[#5EEAD4] shrink-0" />
                    )}
                  </div>

                  <p className="text-sm text-white/70 truncate">
                    {userProfile?.email || currentUser.email}
                  </p>

                  <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 pt-1 text-xs text-white/75">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} weight="duotone" className="text-[#5EEAD4]" />
                      <span>{cityLabel}</span>
                      <button
                        type="button"
                        onClick={openLocationModal}
                        className="ml-1 text-[#5EEAD4] hover:underline font-semibold cursor-pointer"
                      >
                        Change
                      </button>
                    </span>
                    {userProfile?.phone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{userProfile.phone}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowVerificationModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#0B2222] hover:bg-[#5EEAD4] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck size={15} weight="fill" />
                  <span>
                    {userProfile?.isStudentVerified
                      ? 'Verified Student'
                      : userProfile?.studentVerificationStatus === 'pending'
                        ? 'Verification in review'
                        : 'Verify Student ID'}
                  </span>
                </button>
                <span className="text-[11px] text-white/60 tabular-nums">
                  Profile {completionPercent}% complete
                </span>
              </div>
            </div>

            {/* Bottom Hairline Footer Strip */}
            <div className="mt-7 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 text-xs text-white/70">
              <div className="flex items-center flex-wrap gap-x-5 gap-y-1 tabular-nums">
                <span>
                  <strong className="text-white font-semibold">{loading ? '–' : savedListings.length}</strong> saved
                </span>
                <span>
                  <strong className="text-white font-semibold">{loading ? '–' : myListings.length}</strong> listings
                </span>
                <span>
                  <strong className="text-white font-semibold">{loading ? '–' : myMarketplaceItems.length}</strong> market ads
                </span>
              </div>
              <span className="tabular-nums">Member since {memberYear}</span>
            </div>
          </div>
        </motion.section>

        {/* 2. Animated Underline Tab Bar */}
        <div className="mt-8 border-b border-[#E5E7EB] dark:border-[#232933] flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                    : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] font-medium'
                }`}
              >
                <Icon size={16} weight={active ? 'fill' : 'regular'} className={active ? 'text-[#0F766E] dark:text-[#2DD4BF]' : ''} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && !loading && tab.count > 0 && (
                  <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                    {tab.count}
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="profile-tab-underline"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 3. Tab Content */}
        <div className="mt-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
              >
                {/* Left Main Column: Clean iOS/Airbnb Grouped Action Rows */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-10">
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6] mb-3">
                      Your activity
                    </h2>
                    <div className="rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] divide-y divide-[#F1F5F9] dark:divide-[#232933] overflow-hidden">
                      {[
                        {
                          label: 'Saved places',
                          desc: 'Shortlisted PGs, hostels & study libraries',
                          value: loading ? '…' : `${savedListings.length}`,
                          to: '/saved-listings',
                          icon: BookmarkSimple,
                        },
                        {
                          label: 'Marketplace ads',
                          desc: 'Pre-owned books, cycles & room essentials',
                          value: loading ? '…' : `${myMarketplaceItems.length}`,
                          to: '/my-marketplace',
                          icon: Storefront,
                        },
                        {
                          label: 'Hosted listings',
                          desc: pendingCount > 0 ? `${pendingCount} waiting for review` : 'Properties you manage directly',
                          value: loading ? '…' : `${myListings.length}`,
                          to: '/my-listings',
                          icon: Buildings,
                        },
                        {
                          label: 'Direct messages',
                          desc: 'Chats with owners and fellow students',
                          value: 'Open',
                          to: '/messages',
                          icon: ChatCircleDots,
                        },
                        {
                          label: 'Student budget planner',
                          desc: 'Estimate monthly living costs by city',
                          value: 'Tool',
                          to: '/budget',
                          icon: Calculator,
                        },
                      ].map((row) => {
                        const Icon = row.icon;
                        return (
                          <Link
                            key={row.to}
                            to={row.to}
                            className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D]/60 transition-colors"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <Icon
                                size={22}
                                weight="duotone"
                                className="text-[#0F766E] dark:text-[#2DD4BF] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-[14px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                                  {row.label}
                                </p>
                                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
                                  {row.desc}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                                {row.value}
                              </span>
                              <CaretRight
                                size={15}
                                weight="bold"
                                className="text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF]"
                              />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quiet Editorial Safety & Policy Strip (Zero Nested Boxes) */}
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
                        Safety &amp; policies
                      </h2>
                      <Link
                        to="/safety"
                        className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
                      >
                        Safety guide
                      </Link>
                    </div>

                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-y border-[#E5E7EB] dark:border-[#232933]">
                      <div className="py-4 flex items-start gap-3.5">
                        <WarningCircle size={19} weight="duotone" className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                            Never pay token advance online
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                            Always inspect the room physically before transferring any booking or deposit amount.
                          </p>
                        </div>
                      </div>
                      <div className="py-4 flex items-start gap-3.5">
                        <Scales size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                            Zero-brokerage intermediary
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                            Studolink connects students directly with owners under Section 79 of the IT Act, 2000.
                          </p>
                        </div>
                      </div>
                      <div className="py-4 flex items-start gap-3.5">
                        <PhoneCall size={19} weight="duotone" className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                          <div>
                            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                              24x7 National helplines
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                              Emergency <strong className="text-[#0F172A] dark:text-[#F3F4F6]">112</strong> · Tele-MANAS <strong className="text-[#0F172A] dark:text-[#F3F4F6]">14416</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('safety')}
                            className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
                          >
                            Open SOS
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 text-xs text-[#64748B] dark:text-[#9CA3AF]">
                      <Link to="/terms" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Terms of Service</Link>
                      <Link to="/privacy" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Privacy Policy</Link>
                      <Link to="/legal?tab=grievance" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Grievance Cell</Link>
                      <Link to="/help" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Help Center</Link>
                    </div>
                  </div>
                </div>

                {/* Right Sidebar: Profile Completion & Quick Create */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-8">
                  <div className="rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                        Trust checklist
                      </h3>
                      <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                        {completionPercent}%
                      </span>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completionPercent}%` }}
                        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                        className="h-full rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                      />
                    </div>

                    <ul className="space-y-2.5 pt-1">
                      {completionSteps.map((step) => (
                        <li key={step.label} className="flex items-center gap-2.5 text-xs">
                          {step.done ? (
                            <CheckCircle size={16} weight="fill" className="text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                          ) : (
                            <Circle size={16} weight="regular" className="text-[#CBD5E1] dark:text-[#323B49] shrink-0" />
                          )}
                          <span
                            className={
                              step.done
                                ? 'text-[#0F172A] dark:text-[#F3F4F6] font-medium'
                                : 'text-[#64748B] dark:text-[#9CA3AF]'
                            }
                          >
                            {step.label}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {userProfile?.isStudentVerified ? (
                      <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232933] flex items-center justify-between gap-2">
                        <VerifiedStudentBadge size="sm" />
                        <button
                          type="button"
                          onClick={() => setShowVerificationModal(true)}
                          className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] cursor-pointer"
                        >
                          View ID
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowVerificationModal(true)}
                        className="w-full py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {userProfile?.studentVerificationStatus === 'pending' ? 'Review verification' : 'Verify student ID'}
                      </button>
                    )}
                  </div>

                  {/* Quick Publish Actions */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] px-1">
                      Quick actions
                    </h3>
                    <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-y border-[#E5E7EB] dark:border-[#232933]">
                      <Link
                        to="/add-listing"
                        className="py-3.5 px-1 flex items-center justify-between text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Plus size={16} weight="bold" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                          List a PG, mess or library
                        </span>
                        <ArrowRight size={15} />
                      </Link>
                      <Link
                        to="/sell-item"
                        className="py-3.5 px-1 flex items-center justify-between text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Storefront size={16} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                          Sell or donate study gear
                        </span>
                        <ArrowRight size={15} />
                      </Link>
                      <Link
                        to="/settings"
                        className="py-3.5 px-1 flex items-center justify-between text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <GearSix size={16} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          Edit profile &amp; theme
                        </span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>

                  {/* Calm Bottom Sign Out Action */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setShowLogoutConfirm(true)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 transition-colors cursor-pointer px-1"
                    >
                      <SignOut size={16} weight="duotone" />
                      <span>Sign out of this device</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'saved' && (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
                    Saved places
                  </h2>
                  <Link
                    to="/saved-listings"
                    className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
                  >
                    Open full view
                  </Link>
                </div>

                {savedListings.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                    {savedListings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center space-y-3">
                    <BookmarkSimple size={34} weight="duotone" className="mx-auto text-[#94A3B8] dark:text-[#6B7280]" />
                    <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      No saved places yet
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-sm mx-auto">
                      Tap the heart on any PG, library, or mess to keep it shortlisted here.
                    </p>
                    <Link
                      to="/search"
                      className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold"
                    >
                      Explore stays
                    </Link>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'listings' && (
              <motion.div
                key="listings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
                    Hosted listings
                  </h2>
                  <div className="flex items-center gap-4">
                    <Link
                      to="/my-listings"
                      className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]"
                    >
                      Manage all
                    </Link>
                    <Link
                      to="/add-listing"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold"
                    >
                      <Plus size={14} weight="bold" />
                      Add new
                    </Link>
                  </div>
                </div>

                {myListings.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                    {myListings.map((listing) => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center space-y-3">
                    <Buildings size={34} weight="duotone" className="mx-auto text-[#94A3B8] dark:text-[#6B7280]" />
                    <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      No hosted properties yet
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-sm mx-auto">
                      Own a PG, hostel, mess, or library? Publish it free to reach students directly.
                    </p>
                    <Link
                      to="/add-listing"
                      className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold"
                    >
                      List a property
                    </Link>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'roommate' && (
              <motion.div
                key="roommate"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                <ProfileRoommateSection />
              </motion.div>
            )}

            {activeTab === 'books' && (
              <motion.div
                key="books"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                <ProfileFreeNotesSection />
              </motion.div>
            )}

            {activeTab === 'safety' && (
              <motion.div
                key="safety"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                <ProfileEmergencySection />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Sign Out Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowLogoutConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              transition={SPRING_SNAPPY}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-7 shadow-floating text-center space-y-5"
            >
              <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-500/12 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                <SignOut size={22} weight="duotone" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  Sign out of Studolink?
                </h3>
                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF]">
                  You can sign back in anytime with the same account.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="py-2.5 rounded-full bg-[#F1F5F9] hover:bg-[#E5E7EB] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showVerificationModal && (
        <StudentVerificationModal
          onClose={() => setShowVerificationModal(false)}
          onSuccess={() => setShowVerificationModal(false)}
        />
      )}
    </div>
  );
}
