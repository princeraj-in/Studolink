import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing, MarketplaceItem } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  User, LogOut, Settings, Building2, MapPin,
  Star, ShoppingBag, Calculator,
  ShieldCheck, ArrowRight, Scale, AlertTriangle
} from 'lucide-react';
import { useLocationContext } from '../contexts/LocationContext';
import { ProfileRoommateSection } from '../components/profile/ProfileRoommateSection';
import { ProfileFreeNotesSection } from '../components/profile/ProfileFreeNotesSection';
import { ProfileEmergencySection } from '../components/profile/ProfileEmergencySection';
import { UserAvatar } from '../components/common/UserAvatar';
import { VerifiedStudentBadge } from '../components/common/TrustBadge';
import { StudentVerificationModal } from '../components/profile/StudentVerificationModal';

export default function Profile() {
  const { currentUser, userProfile, logout } = useAuth();
  const { userLocation, openLocationModal } = useLocationContext();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [savedListings, setSavedListings] = useState<Listing[]>([]);
  const [myMarketplaceItems, setMyMarketplaceItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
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

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] px-4 bg-[#F8F9FB] dark:bg-[#0E1116]">
        <div className="p-8 sm:p-10 text-center max-w-md w-full bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center mx-auto mb-4 text-[#0F766E] dark:text-[#2DD4BF]">
            <User className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-2">Not Signed In</h2>
          <p className="text-[#475569] dark:text-[#9CA3AF] text-sm mb-6 leading-relaxed">
            Sign in to access your personal dashboard, saved accommodations, marketplace ads, and account settings.
          </p>
          <Link
            to="/login"
            className="block w-full py-3 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] rounded-xl font-semibold text-sm transition-colors"
          >
            Sign In / Register
          </Link>
        </div>
      </div>
    );
  }

  const pendingCount = myListings.filter(l => l.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-16 space-y-6">

        {/* Top Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <UserAvatar
                photoURL={userProfile?.photoURL || currentUser?.photoURL}
                name={userProfile?.name || currentUser?.displayName}
                email={userProfile?.email || currentUser?.email}
                size="xl"
              />

              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap mb-1">
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight truncate">
                    {userProfile?.name || 'Student User'}
                  </h1>
                  <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    · {userProfile?.role === 'admin' ? 'Administrator' : userProfile?.role === 'contributor' ? 'Host / Contributor' : 'Student'}
                  </span>
                  {userProfile?.isStudentVerified && <VerifiedStudentBadge size="md" />}
                </div>

                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CA3AF] truncate mb-2">
                  {userProfile?.email || currentUser.email}
                </p>

                <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[#64748B] dark:text-[#9CA3AF]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span className="font-medium text-[#0F172A] dark:text-[#F3F4F6]">
                      {userLocation ? `${userLocation.city}${userLocation.state ? `, ${userLocation.state}` : ''}` : 'Kota'}
                    </span>
                    <button
                      type="button"
                      onClick={openLocationModal}
                      className="ml-1 font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
                    >
                      Change
                    </button>
                  </span>
                  {userProfile?.phone && (
                    <>
                      <span>·</span>
                      <span className="tabular-nums">{userProfile.phone}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
              <Link
                to="/settings"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#CBD5E1] dark:border-[#323B49] font-semibold text-xs transition-colors"
              >
                <Settings className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 font-semibold text-xs transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Student Verification Banner */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {userProfile?.isStudentVerified ? (
                    <span className="text-emerald-700 dark:text-emerald-400">Official Verified Student Active</span>
                  ) : userProfile?.studentVerificationStatus === 'pending' ? (
                    <span className="text-amber-700 dark:text-amber-400">Student ID Verification Under Review</span>
                  ) : (
                    <span>Get Your Free Verified Student Mark</span>
                  )}
                </h2>
                {userProfile?.isStudentVerified && <VerifiedStudentBadge size="sm" />}
              </div>
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-0.5">
                {userProfile?.isStudentVerified
                  ? `Verified with ${userProfile.studentVerificationData?.collegeOrCoaching || 'Coaching Institute'} · Higher trust on Roommate Finder & Marketplace`
                  : userProfile?.studentVerificationStatus === 'pending'
                    ? 'Moderators verify coaching enrollment & college cards within 12–24 hours.'
                    : 'Verify coaching or college enrollment to boost trust on Roommate matching & Marketplace.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowVerificationModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{userProfile?.isStudentVerified ? 'View Verification' : userProfile?.studentVerificationStatus === 'pending' ? 'Review Details' : 'Verify Student ID'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Link
            to="/saved-listings"
            className="group p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <Star className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                {loading ? '...' : savedListings.length}
              </div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Saved Bookmarks</p>
            </div>
          </Link>

          <Link
            to="/my-marketplace"
            className="group p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <ShoppingBag className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                {loading ? '...' : myMarketplaceItems.length}
              </div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Marketplace Ads</p>
            </div>
          </Link>

          <Link
            to="/my-listings"
            className="group p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <Building2 className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                  {loading ? '...' : myListings.length}
                </span>
                {pendingCount > 0 && (
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {pendingCount} review
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Hosted Listings</p>
            </div>
          </Link>

          <Link
            to="/budget"
            className="group p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <Calculator className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">Planner</div>
              <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Student Budget Tool</p>
            </div>
          </Link>
        </div>

        {/* Profile feature sections */}
        <ProfileRoommateSection />
        <ProfileFreeNotesSection />
        <ProfileEmergencySection />

        {/* Safety & Legal Hub */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#232933] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">Student Safety & Platform Policy</h3>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                  Zero-brokerage directory, anti-scam rules · IT Act Sec. 79
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to="/terms"
                className="px-3.5 py-1.5 rounded-lg bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold border border-[#E5E7EB] dark:border-[#232933] transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                to="/safety"
                className="px-3.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-500/30 transition-colors"
              >
                Safety Advisory
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] space-y-1">
              <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Never Pay Token Online
              </span>
              <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                Bina physically room dekhe WhatsApp ya call par kisi ko gate pass ya booking advance na bhejein.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] space-y-1">
              <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                Intermediary Portal
              </span>
              <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                Studolink connects students and owners directly. Lease agreement aur deposit ki zimmedari landlord-tenant ki hoti hai.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] space-y-1">
              <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Emergency & Support
              </span>
              <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed tabular-nums">
                National Helpline: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">112</strong> · Tele-MANAS: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">14416</strong> (24x7 Free).
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2 pt-2 text-xs text-[#64748B] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-[#232933]">
            <span>By using Studolink, you agree to our student platform terms.</span>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:underline">Privacy Policy</Link>
              <Link to="/legal?tab=grievance" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:underline">Grievance Cell</Link>
              <Link to="/help" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold">Help Center</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Logout Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 shadow-xl text-center"
          >
            <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center mx-auto mb-4 text-rose-600 dark:text-rose-400">
              <LogOut className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5">Log Out of Your Account?</h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-6 leading-relaxed">
              Are you sure you want to end your active session on this device?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="py-2.5 rounded-xl bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#232933] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Yes, Log Out
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showVerificationModal && (
        <StudentVerificationModal
          onClose={() => setShowVerificationModal(false)}
          onSuccess={() => setShowVerificationModal(false)}
        />
      )}
    </div>
  );
}
