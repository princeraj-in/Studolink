import React from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../types';
import { Building2, Star, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { currentUser, userProfile } = useAuth();
  const isSaved = userProfile?.savedListings?.includes(listing.id) || false;

  const toggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) return;

    try {
      const userRef = doc(db, 'users', currentUser.uid);
      if (isSaved) {
        await updateDoc(userRef, {
          savedListings: arrayRemove(listing.id),
        });
      } else {
        await updateDoc(userRef, {
          savedListings: arrayUnion(listing.id),
        });
      }
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group flex flex-col h-full rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden transition-all duration-150 hover:border-[#CBD5E1] dark:hover:border-[#323B49] hover:shadow-md dark:hover:shadow-none card-content-auto"
    >
      <div className="aspect-[4/3] w-full relative overflow-hidden bg-[#F1F5F9] dark:bg-[#1C222D]">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            loading="lazy"
            decoding="async"
            className="object-cover w-full h-full group-hover:scale-[1.03] transition-transform duration-300 ease-out"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#94A3B8] dark:text-[#6B7280]">
            <Building2 className="h-10 w-10" />
          </div>
        )}

        {currentUser && (
          <button
            type="button"
            onClick={toggleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/95 dark:bg-[#151921]/90 border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${
                isSaved
                  ? 'fill-rose-500 text-rose-500'
                  : 'text-[#475569] dark:text-[#9CA3AF]'
              }`}
            />
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#9CA3AF] mb-1.5">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
              {listing.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{listing.city}</span>
            {listing.isVerifiedPG && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 shrink-0 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified
                </span>
              </>
            )}
          </div>

          <div className="inline-flex items-center gap-1 text-[#0F172A] dark:text-[#F3F4F6] font-semibold shrink-0 tabular-nums">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : 'New'}</span>
          </div>
        </div>

        <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
          {listing.title}
        </h3>

        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] line-clamp-1 mt-1">
          {listing.description || listing.address}
        </p>

        <div className="mt-auto pt-4 flex items-baseline justify-between gap-2 border-t border-[#F1F5F9] dark:border-[#232933] mt-4">
          <div className="tabular-nums">
            <span className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              ₹{listing.price.toLocaleString()}
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] ml-1">/ month</span>
          </div>
          <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] group-hover:underline">
            View details
          </span>
        </div>
      </div>
    </Link>
  );
}
