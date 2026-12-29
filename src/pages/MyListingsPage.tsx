import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import {
  Buildings,
  Plus,
  MapPin,
  Trash,
  PencilSimple,
  ArrowRight,
  CheckCircle,
  Clock,
  ShieldCheck,
} from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { FadeImage } from '../components/ui/MotionPrimitives';
import { toast } from 'sonner';
import { VerifiedPGBadge } from '../components/common/TrustBadge';
import { PGVerificationModal } from '../components/profile/PGVerificationModal';

export default function MyListingsPage() {
  const { currentUser } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedListingForVerification, setSelectedListingForVerification] = useState<Listing | null>(null);

  useEffect(() => {
    const fetchListings = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, 'listings'), where('authorId', '==', currentUser.uid));
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Listing));
        data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setListings(data);
      } catch (err) {
        console.warn('Notice: Error fetching user listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [currentUser]);

  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const approvedCount = listings.filter((l) => l.status === 'approved').length;
  const rejectedCount = listings.filter((l) => l.status === 'rejected').length;

  const filteredListings = listings.filter((item) => {
    if (statusFilter === 'all') return true;
    return item.status === statusFilter;
  });

  const deleteListing = async (listingId: string) => {
    if (!window.confirm('Are you sure you want to delete this accommodation listing?')) return;
    try {
      await deleteDoc(doc(db, 'listings', listingId));
      setListings((prev) => prev.filter((l) => l.id !== listingId));
      toast.success('Listing deleted successfully');
    } catch (err) {
      console.error('Failed to delete listing:', err);
      toast.error('Failed to delete listing');
    }
  };

  const tabs: { id: 'all' | 'pending' | 'approved' | 'rejected'; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: listings.length },
    { id: 'pending', label: 'Under Review', count: pendingCount },
    { id: 'approved', label: 'Live', count: approvedCount },
    ...(rejectedCount > 0 ? [{ id: 'rejected' as const, label: 'Needs Changes', count: rejectedCount }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-24 md:pb-14">
        <PersonalPageHeader
          title="My Listings"
          subtitle="Manage your hosted PGs, hostels, silent libraries & mess services"
          badge={`${listings.length} Listed`}
          icon={Buildings}
          exitUrl="/profile"
          backLabel="Profile"
          rightAction={
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" weight="bold" />
              <span className="hidden sm:inline">Add listing</span>
            </Link>
          }
        />

        {/* Subtle editorial guidance strip */}
        <div className="mt-6 py-3.5 px-4 rounded-2xl bg-[#F1F5F9]/80 dark:bg-[#151921] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 text-sm">
            <Clock className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5 sm:mt-0" weight="duotone" />
            <p className="text-[#475569] dark:text-[#9CA3AF] leading-snug">
              New listings go through a quick review before appearing in public search.
            </p>
          </div>
          <Link
            to="/add-listing"
            className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>List another</span>
            <ArrowRight className="w-3 h-3" weight="bold" />
          </Link>
        </div>

        {/* Animated underline tabs */}
        <div className="mt-6 mb-8 border-b border-[#E5E7EB] dark:border-[#232933] flex items-center gap-6 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                    : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="ml-1.5 text-xs tabular-nums opacity-70">{tab.count}</span>
                {active && (
                  <motion.span
                    layoutId="my-listings-filter"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[4/3] rounded-2xl animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                <div className="h-3.5 w-1/3 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                <div className="h-5 w-3/4 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                <div className="h-4 w-1/2 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
              </div>
            ))}
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {filteredListings.map((item) => (
              <article key={item.id} className="group flex flex-col">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EAECEF] dark:bg-[#1C222D]">
                  <Link to={`/listing/${item.id}`} className="block w-full h-full">
                    {item.images && item.images.length > 0 ? (
                      <FadeImage
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                        <Buildings className="w-10 h-10" weight="duotone" />
                      </div>
                    )}
                  </Link>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <Link
                      to={`/edit-listing/${item.id}`}
                      className="w-9 h-9 rounded-full bg-white/90 dark:bg-[#0E1116]/85 backdrop-blur-md text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] flex items-center justify-center shadow-sm transition-colors"
                      title="Edit listing"
                      aria-label="Edit listing"
                    >
                      <PencilSimple className="w-4 h-4" weight="bold" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteListing(item.id)}
                      className="w-9 h-9 rounded-full bg-white/90 dark:bg-[#0E1116]/85 backdrop-blur-md text-[#0F172A] dark:text-[#F3F4F6] hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                      title="Delete listing"
                      aria-label="Delete listing"
                    >
                      <Trash className="w-4 h-4" weight="bold" />
                    </button>
                  </div>
                </div>

                <div className="pt-3.5 flex flex-col flex-grow justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] font-medium">
                      <span className="capitalize font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        {item.category}
                      </span>
                      <span className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                      <span
                        className={
                          item.status === 'approved'
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : item.status === 'rejected'
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'text-amber-700 dark:text-amber-400 font-semibold'
                        }
                      >
                        {item.status === 'approved'
                          ? 'Live'
                          : item.status === 'rejected'
                          ? 'Needs Changes'
                          : 'Under Review'}
                      </span>
                      {item.isVerifiedPG && (
                        <>
                          <span className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                          <VerifiedPGBadge size="sm" />
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-[17px] font-semibold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] line-clamp-1 mt-1">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" weight="bold" />
                      <span className="truncate">
                        {item.city} · {item.address}
                      </span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-2 text-xs">
                    {item.isVerifiedPG ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" weight="fill" />
                        Verified PG
                      </span>
                    ) : item.pgVerificationStatus === 'pending' ? (
                      <span className="text-amber-700 dark:text-amber-400 font-medium inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" weight="duotone" />
                        Verification in review
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedListingForVerification(item)}
                        className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" weight="duotone" />
                        Verify PG
                      </button>
                    )}

                    <div className="flex items-center gap-3">
                      <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                        ₹{item.price.toLocaleString('en-IN')}
                        <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] font-normal">/mo</span>
                      </p>
                      <Link
                        to={`/listing/${item.id}`}
                        className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E2E8F0] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] flex items-center justify-center transition-colors"
                        title="Preview listing"
                        aria-label="Preview listing"
                      >
                        <ArrowRight className="w-3.5 h-3.5" weight="bold" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-20 px-4 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-5">
              <Buildings className="w-7 h-7" weight="duotone" />
            </div>
            <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] mb-2">
              {statusFilter === 'all' ? 'No hosted listings yet' : 'No listings in this view'}
            </h3>
            <p className="text-[#64748B] dark:text-[#9CA3AF] text-sm mb-7 leading-relaxed">
              Own or manage a student PG, hostel, silent library, or tiffin service? Publish it for free.
            </p>
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
            >
              <Plus className="w-4 h-4" weight="bold" />
              <span>Add accommodation</span>
            </Link>
          </div>
        )}

        {selectedListingForVerification && (
          <PGVerificationModal
            listing={selectedListingForVerification}
            onClose={() => setSelectedListingForVerification(null)}
            onSuccess={() => {
              setListings((prev) =>
                prev.map((l) =>
                  l.id === selectedListingForVerification.id ? { ...l, pgVerificationStatus: 'pending' } : l
                )
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
