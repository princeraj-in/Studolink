import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { Star, MapPin, Building2, Trash2, ArrowRight, Search } from 'lucide-react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { toast } from 'sonner';

export default function SavedListingsPage() {
  const { currentUser, userProfile } = useAuth();
  const [savedListings, setSavedListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        if (userProfile?.savedListings && userProfile.savedListings.length > 0) {
          const docs = await Promise.all(
            userProfile.savedListings.map(async (savedId) => {
              try {
                const snap = await getDoc(doc(db, 'listings', savedId));
                if (snap.exists()) {
                  const data = { id: snap.id, ...snap.data() } as Listing;
                  if (data.status === 'approved' || data.authorId === currentUser.uid) {
                    return data;
                  }
                }
              } catch (e) {
                console.warn(`Could not load saved listing ${savedId}:`, e);
              }
              return null;
            })
          );
          setSavedListings(docs.filter((l): l is Listing => l !== null));
        } else {
          setSavedListings([]);
        }
      } catch (err) {
        console.error('Error fetching saved listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSaved();
  }, [currentUser, userProfile?.savedListings]);

  const removeSavedListing = async (listingId: string) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        savedListings: arrayRemove(listingId),
      });
      setSavedListings((prev) => prev.filter((l) => l.id !== listingId));
      toast.success('Listing removed from bookmarks');
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
      toast.error('Failed to remove listing');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-20 md:pb-12">
        <PersonalPageHeader
          title="Saved Listings"
          subtitle="Your bookmarked student PGs, hostels, silent libraries & mess services"
          badge={`${savedListings.length} Saved`}
          icon={Star}
          exitUrl="/profile"
          backLabel="Profile"
        />

        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl h-72 animate-pulse bg-[#E5E7EB]/60 dark:bg-[#1C222D]" />
              ))}
            </div>
          ) : savedListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedListings.map((listing) => (
                <div
                  key={listing.id}
                  className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] rounded-2xl overflow-hidden flex flex-col transition-colors group"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                    {listing.images && listing.images.length > 0 ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                        <Building2 className="w-10 h-10" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSavedListing(listing.id);
                      }}
                      title="Remove from saved"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 dark:bg-[#151921]/95 border border-[#E5E7EB] dark:border-[#232933] text-[#475569] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-grow justify-between">
                    <div>
                      <div className="text-[11px] font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1">
                        <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold uppercase tracking-wider">{listing.category}</span>
                        <span> · </span>
                        <span>{listing.city}</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-1">
                        {listing.title}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{listing.address}</span>
                      </p>
                    </div>

                    <div className="pt-3 mt-4 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between">
                      <p className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                        ₹{listing.price.toLocaleString('en-IN')}
                        <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] font-normal"> /mo</span>
                      </p>
                      <Link
                        to={`/listing/${listing.id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors"
                      >
                        <span>View</span>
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
                <Star className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5">No Saved Properties Yet</h3>
              <p className="text-[#475569] dark:text-[#9CA3AF] text-sm mb-6 leading-relaxed">
                Tap the save icon on any PG, hostel, or library to keep it handy here.
              </p>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Explore Listings</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
