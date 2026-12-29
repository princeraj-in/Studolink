import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { Building2, PlusCircle, MapPin, Trash2, Edit3, ArrowRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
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

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-20 md:pb-12">
        <PersonalPageHeader
          title="My Hosted Accommodations"
          subtitle="Manage your listed student PGs, hostels, silent study libraries, and mess facilities"
          badge={`${listings.length} Listed`}
          icon={Building2}
          exitUrl="/profile"
          backLabel="Profile"
          rightAction={
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Add Listing</span>
            </Link>
          }
        />

        {/* Guidance Banner */}
        <div className="mt-6 mb-5 p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-[#0F172A] dark:text-[#F3F4F6] text-sm">Admin Verification & Approval</h4>
              <p className="text-[#475569] dark:text-[#9CA3AF] mt-0.5">
                Newly submitted listings undergo a quick review before appearing in public search.
              </p>
            </div>
          </div>
          <Link
            to="/add-listing"
            className="px-3.5 py-2 rounded-lg bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F766E] dark:text-[#2DD4BF] font-semibold text-xs border border-[#E5E7EB] dark:border-[#232933] transition-colors inline-flex items-center gap-1 shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Post Another PG</span>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] mb-6 overflow-x-auto scrollbar-none w-fit max-w-full">
          {[
            { id: 'all', label: `All (${listings.length})` },
            { id: 'pending', label: `Under Review (${pendingCount})` },
            { id: 'approved', label: `Live (${approvedCount})` },
            ...(rejectedCount > 0 ? [{ id: 'rejected', label: `Needs Changes (${rejectedCount})` }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs'
                  : 'text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl h-64 animate-pulse bg-[#E5E7EB]/60 dark:bg-[#1C222D]" />
            ))}
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                  {item.images && item.images.length > 0 ? (
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                      <Building2 className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <Link
                      to={`/edit-listing/${item.id}`}
                      className="w-8 h-8 rounded-full bg-white/95 dark:bg-[#151921]/95 border border-[#E5E7EB] dark:border-[#232933] text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] flex items-center justify-center transition-colors"
                      title="Edit listing"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteListing(item.id)}
                      className="w-8 h-8 rounded-full bg-white/95 dark:bg-[#151921]/95 border border-[#E5E7EB] dark:border-[#232933] text-[#0F172A] dark:text-[#F3F4F6] hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-grow justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium mb-1">
                      <span className="uppercase tracking-wider font-semibold text-[#0F766E] dark:text-[#2DD4BF]">{item.category}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className={
                        item.status === 'approved'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : item.status === 'rejected'
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : 'text-amber-700 dark:text-amber-400 font-semibold'
                      }>
                        {item.status === 'approved' ? 'Live' : item.status === 'rejected' ? 'Needs Changes' : 'Under Review'}
                      </span>
                      {item.isVerifiedPG && (
                        <>
                          <span className="text-[#94A3B8]">·</span>
                          <VerifiedPGBadge size="sm" />
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.city} · {item.address}</span>
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E5E7EB] dark:border-[#232933] text-xs">
                    {item.isVerifiedPG ? (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified PG active
                      </span>
                    ) : item.pgVerificationStatus === 'pending' ? (
                      <span className="text-amber-700 dark:text-amber-400 font-medium inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Verification in review
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedListingForVerification(item)}
                        className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Apply for Verification &rarr;
                      </button>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between">
                    <p className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                      ₹{item.price.toLocaleString('en-IN')}
                      <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] font-normal"> /mo</span>
                    </p>
                    <Link
                      to={`/listing/${item.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs border border-[#E5E7EB] dark:border-[#232933]"
                    >
                      <span>Preview</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center max-w-lg mx-auto bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5">No Hosted Listings Yet</h3>
            <p className="text-[#475569] dark:text-[#9CA3AF] text-sm mb-6 leading-relaxed">
              Own or manage a student PG, hostel, silent library, or tiffin service? List it for free.
            </p>
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Accommodation</span>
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
