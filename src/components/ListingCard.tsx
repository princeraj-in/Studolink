import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Listing } from '../types';
import { Building2, Star, Heart, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SPRING_SNAPPY } from './ui/MotionPrimitives';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { currentUser, userProfile } = useAuth();
  const isSaved = userProfile?.savedListings?.includes(listing.id) || false;
  const images = listing.images?.filter(Boolean) || [];
  const [imgIndex, setImgIndex] = useState(0);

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

  const stepImage = (e: React.MouseEvent, dir: 1 | -1) => {
    e.preventDefault();
    e.stopPropagation();
    if (images.length <= 1) return;
    setImgIndex((prev) => (prev + dir + images.length) % images.length);
  };

  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group flex flex-col h-full card-content-auto"
    >
      {/* Frameless Airbnb-Style Media Container */}
      <div className="aspect-[4/3] w-full relative overflow-hidden rounded-2xl bg-[#E5E7EB]/60 dark:bg-[#1C222D]">
        {images.length > 0 ? (
          <img
            src={images[imgIndex]}
            alt={listing.title}
            loading="lazy"
            decoding="async"
            className="object-cover w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#94A3B8] dark:text-[#6B7280]">
            <Building2 className="h-10 w-10" />
          </div>
        )}

        {/* Subtle bottom scrim when dots are visible */}
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 to-transparent" />
        )}

        {/* Verified mark (single restrained badge only when verified) */}
        {listing.isVerifiedPG && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/92 dark:bg-[#151921]/90 backdrop-blur-md text-[11px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] shadow-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            Verified
          </span>
        )}

        {/* Spring Save Heart */}
        {currentUser && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.78 }}
            whileHover={{ scale: 1.08 }}
            transition={SPRING_SNAPPY}
            onClick={toggleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-white/90 dark:bg-[#151921]/85 backdrop-blur-md flex items-center justify-center shadow-xs cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isSaved
                  ? 'fill-rose-500 text-rose-500'
                  : 'text-[#0F172A] dark:text-[#F3F4F6]'
              }`}
            />
          </motion.button>
        )}

        {/* Mini Hover Gallery Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => stepImage(e, -1)}
              aria-label="Previous photo"
              className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/92 text-[#0F172A] flex items-center justify-center shadow-md hover:scale-105 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => stepImage(e, 1)}
              aria-label="Next photo"
              className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white/92 text-[#0F172A] flex items-center justify-center shadow-md hover:scale-105 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5">
              {images.slice(0, 5).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    i === imgIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Crisp Open Editorial Metadata (No heavy box wrapper!) */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
            {listing.title}
          </h3>
          <div className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] shrink-0 tabular-nums">
            <Star className="h-3.5 w-3.5 text-[#0F172A] dark:text-[#F3F4F6] fill-current" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : 'New'}</span>
          </div>
        </div>

        <p className="text-[13px] text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
          {listing.category} · {listing.city}
        </p>

        <div className="mt-2 pt-0.5 flex items-baseline gap-1 tabular-nums">
          <span className="font-display text-[16px] font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            ₹{listing.price.toLocaleString('en-IN')}
          </span>
          <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">month</span>
        </div>
      </div>
    </Link>
  );
}
