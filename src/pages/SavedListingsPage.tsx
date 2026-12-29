import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import {
  BookmarkSimple,
  MapPin,
  Buildings,
  Trash,
  ArrowRight,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { FadeImage } from '../components/ui/MotionPrimitives';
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-24 md:pb-14">
        <PersonalPageHeader
          title="Saved Listings"
          subtitle="Bookmarked PGs, hostels, silent libraries & mess services"
          badge={`${savedListings.length} Saved`}
          icon={BookmarkSimple}
          exitUrl="/profile"
          backLabel="Profile"
        />

        <div className="mt-8">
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
          ) : savedListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {savedListings.map((listing) => (
                <article key={listing.id} className="group flex flex-col">
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EAECEF] dark:bg-[#1C222D]">
                    <Link to={`/listing/${listing.id}`} className="block w-full h-full">
                      {listing.images && listing.images.length > 0 ? (
                        <FadeImage
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                          <Buildings className="w-10 h-10" weight="duotone" />
                        </div>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSavedListing(listing.id);
                      }}
                      title="Remove from saved"
                      aria-label="Remove from saved"
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-[#0E1116]/85 backdrop-blur-md text-[#0F172A] dark:text-[#F3F4F6] hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <Trash className="w-4 h-4" weight="bold" />
                    </button>
                  </div>

                  <div className="pt-3.5 flex flex-col flex-grow justify-between gap-3">
                    <div>
                      <p className="text-[12px] text-[#64748B] dark:text-[#9CA3AF]">
                        <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] capitalize">
                          {listing.category}
                        </span>
                        <span className="mx-1.5 text-[#CBD5E1] dark:text-[#334155]">·</span>
                        <span>{listing.city}</span>
                      </p>
                      <Link to={`/listing/${listing.id}`} className="block mt-1">
                        <h3 className="font-display text-[17px] font-semibold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] line-clamp-1 transition-colors">
                          {listing.title}
                        </h3>
                      </Link>
                      <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" weight="bold" />
                        <span className="truncate">{listing.address}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between">
                      <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                        ₹{listing.price.toLocaleString('en-IN')}
                        <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] font-normal"> /mo</span>
                      </p>
                      <Link
                        to={`/listing/${listing.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" weight="bold" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-20 px-4 text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-5">
                <BookmarkSimple className="w-7 h-7" weight="duotone" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] mb-2">
                No saved properties yet
              </h3>
              <p className="text-[#64748B] dark:text-[#9CA3AF] text-sm mb-7 leading-relaxed">
                Tap the heart icon on any PG, hostel, or silent library to shortlist it here.
              </p>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
              >
                <MagnifyingGlass className="w-4 h-4" weight="bold" />
                <span>Explore listings</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
