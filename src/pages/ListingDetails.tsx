import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Listing, Review } from '../types';
import {
  MapPin,
  Phone,
  User,
  Star,
  CalendarBlank,
  WhatsappLogo,
  ArrowLeft,
  Heart,
  ShareNetwork,
  Check,
  ChatCircleDots,
  CircleNotch,
  SealCheck,
  X,
  Buildings,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { APP_CONFIG } from '../lib/appConfig';
import { getOrCreateConversation } from '../lib/chatService';
import { toast } from 'sonner';
import { VerifiedPGBadge } from '../components/common/TrustBadge';
import { PGVerificationModal } from '../components/profile/PGVerificationModal';
import { SEOHead } from '../components/common/SEOHead';
import { formatWhatsAppUrl } from '../lib/utils';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/ui/MotionPrimitives';

export default function ListingDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, userProfile, isAdmin } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);
  const [showPGModal, setShowPGModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchListingAndReviews = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'listings', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Listing;
          const isAuthor = currentUser && currentUser.uid === data.authorId;

          if (data.status === 'approved' || isAuthor || isAdmin) {
            setListing(data);
          } else {
            setListing(null);
          }
        } else {
          setListing(null);
        }

        const q = query(collection(db, 'reviews'), where('listingId', '==', id));
        const reviewSnap = await getDocs(q);
        const fetchedReviews = reviewSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Review[];
        fetchedReviews.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setReviews(fetchedReviews);
      } catch (error: any) {
        console.error('Error fetching details:', error);
        if (error.code === 'permission-denied') {
          setListing(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchListingAndReviews();
  }, [id, currentUser, userProfile, isAdmin]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile || !id) return;

    setSubmittingReview(true);
    try {
      const newReview: Omit<Review, 'id'> = {
        listingId: id,
        userId: currentUser.uid,
        userName: userProfile.name,
        rating,
        comment,
        createdAt: Date.now(),
      };

      const docRef = await addDoc(collection(db, 'reviews'), newReview);
      const updatedReviews = [{ id: docRef.id, ...newReview }, ...reviews];
      setReviews(updatedReviews);

      const newReviewCount = updatedReviews.length;
      const newAverageRating = updatedReviews.reduce((acc, rev) => acc + rev.rating, 0) / newReviewCount;

      await updateDoc(doc(db, 'listings', id), {
        averageRating: newAverageRating,
        reviewCount: newReviewCount,
      });

      setListing(prev => prev ? { ...prev, averageRating: newAverageRating, reviewCount: newReviewCount } : null);
      setComment('');
      setRating(5);
      toast.success('Review submitted');
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F8F9FB] dark:bg-[#0E1116]">
        <div className="animate-spin rounded-full h-9 w-9 border-2 border-[#E5E7EB] dark:border-[#232933] border-t-[#0F766E] dark:border-t-[#2DD4BF]" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F8F9FB] dark:bg-[#0E1116] px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-2">Listing not found</h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mb-6">This listing may have been removed or is pending approval.</p>
        <Link to="/search" className="px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold">
          Browse Listings
        </Link>
      </div>
    );
  }

  const images = listing.images?.filter(Boolean) || [];

  const averageRating = listing.averageRating
    ? listing.averageRating.toFixed(1)
    : reviews.length > 0
      ? (reviews.reduce((acc, rev) => acc + rev.rating, 0) / reviews.length).toFixed(1)
      : 'New';

  const isSaved = userProfile?.savedListings?.includes(listing.id) || false;

  const toggleSave = async () => {
    if (!currentUser) return;
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      if (isSaved) {
        await updateDoc(userRef, { savedListings: arrayRemove(listing.id) });
      } else {
        await updateDoc(userRef, { savedListings: arrayUnion(listing.id) });
      }
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  const handleShare = () => {
    const listingUrl = APP_CONFIG.getListingUrl(listing.id);
    const shareText = `Check out "${listing.title}" (₹${listing.price.toLocaleString('en-IN')}/mo) in ${listing.city} on Studolink: ${listingUrl}`;

    if (navigator.share) {
      navigator.share({
        title: `${listing.title} - Studolink`,
        text: shareText,
        url: listingUrl,
      }).catch(() => {
        navigator.clipboard.writeText(listingUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      });
    } else {
      navigator.clipboard.writeText(listingUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleStartChat = async () => {
    if (!currentUser) {
      toast.info('Please login to chat with the provider');
      navigate('/login');
      return;
    }
    if (currentUser.uid === listing.authorId) {
      toast.info('This is your own listing!');
      return;
    }

    setStartingChat(true);
    try {
      const convId = await getOrCreateConversation(
        currentUser,
        userProfile,
        {
          uid: listing.authorId,
          name: listing.authorName,
          role: 'contributor',
        },
        {
          id: listing.id,
          title: listing.title,
          price: listing.price,
          category: listing.category,
          image: images[0] || '',
          city: listing.city,
        }
      );
      navigate(`/messages/${convId}`);
    } catch (e: any) {
      console.error('Chat navigation error:', e);
      toast.error('Could not initiate in-app chat. Please try again.');
    } finally {
      setStartingChat(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] pb-24 md:pb-16">
      <SEOHead
        customTitle={`${listing.title} – ${listing.category} in ${listing.city} - Studolink`}
        customDescription={`Rent: ₹${listing.price.toLocaleString('en-IN')}/mo. ${listing.description.substring(0, 140)}...`}
        ogImage={images[0]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Accommodation',
          name: listing.title,
          description: listing.description,
          address: {
            '@type': 'PostalAddress',
            addressLocality: listing.city,
            streetAddress: listing.address,
          },
          offers: {
            '@type': 'Offer',
            price: String(listing.price),
            priceCurrency: 'INR',
          },
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Top Action Bar */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <Link
            to={-1 as any}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors cursor-pointer"
            >
              {copiedLink ? <Check size={14} weight="bold" className="text-[#0F766E] dark:text-[#2DD4BF]" /> : <ShareNetwork size={14} weight="duotone" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            {currentUser && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                transition={SPRING_SNAPPY}
                onClick={toggleSave}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors cursor-pointer"
              >
                <Heart size={14} weight={isSaved ? 'fill' : 'regular'} className={isSaved ? 'text-rose-500' : ''} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Title Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="mb-6"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
            {listing.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#475569] dark:text-[#9CA3AF] mt-2">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
              <Star size={14} weight="fill" />
              {averageRating}
            </span>
            <span>·</span>
            <span className="underline decoration-[#CBD5E1] dark:decoration-[#323B49] tabular-nums">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </span>
            <span>·</span>
            <span className="text-[#0F766E] dark:text-[#2DD4BF] font-medium">{listing.category}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} weight="duotone" />
              {listing.city}
            </span>
            {listing.isVerifiedPG && (
              <>
                <span>·</span>
                <VerifiedPGBadge size="sm" />
              </>
            )}
          </div>
        </motion.div>

        {/* Airbnb-Style Photo Mosaic Gallery */}
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          className="mb-10"
        >
          {images.length === 0 ? (
            <div className="h-72 sm:h-96 rounded-3xl bg-[#F1F5F9] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col items-center justify-center text-[#64748B] dark:text-[#6B7280] gap-2">
              <Buildings size={40} weight="duotone" className="opacity-50" />
              <span className="text-sm">No photos attached yet</span>
            </div>
          ) : images.length === 1 && images[0] ? (
            <button
              type="button"
              onClick={() => setLightboxImg(images[0] || null)}
              className="w-full h-[300px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden bg-[#1C222D] block cursor-pointer group"
            >
              <img
                src={images[0]}
                alt={listing.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                referrerPolicy="no-referrer"
              />
            </button>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 h-[320px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden">
              <button
                type="button"
                onClick={() => images[0] && setLightboxImg(images[0])}
                className="md:col-span-7 h-full overflow-hidden bg-[#1C222D] cursor-pointer group"
              >
                <img
                  src={images[0]}
                  alt={`${listing.title} photo 1`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  referrerPolicy="no-referrer"
                />
              </button>
              <div className="hidden md:grid md:col-span-5 grid-rows-2 gap-2.5 h-full">
                {images.slice(1, 3).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setLightboxImg(img)}
                    className="h-full overflow-hidden bg-[#1C222D] cursor-pointer group"
                  >
                    <img
                      src={img}
                      alt={`${listing.title} photo ${i + 2}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Main 2-Column Editorial Layout with Sticky Booking/Contact Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Content Column */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            {/* Listed By Row */}
            <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB] dark:border-[#232933]">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center font-display font-bold text-lg shrink-0">
                  {listing.authorName?.charAt(0).toUpperCase() || <User className="h-5 w-5" />}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    Hosted by {listing.authorName}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                    Direct owner contact · 0% brokerage commission
                  </p>
                </div>
              </div>
              {listing.isVerifiedPG && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  <SealCheck size={16} weight="fill" />
                  Verified stay
                </div>
              )}
            </div>

            {/* Owner Verification Action */}
            {currentUser && (currentUser.uid === listing.authorId || isAdmin) && (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#475569] dark:text-[#9CA3AF]">
                  {listing.isVerifiedPG ? (
                    <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Verified PG badge is active</span>
                  ) : listing.pgVerificationStatus === 'pending' ? (
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">Verification under review</span>
                  ) : (
                    <span>Apply to add an official Studolink verification mark</span>
                  )}
                </span>
                <button
                  onClick={() => setShowPGModal(true)}
                  className="px-4 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer shrink-0"
                >
                  {listing.isVerifiedPG ? 'View Verification' : listing.pgVerificationStatus === 'pending' ? 'Review Details' : 'Verify Listing'}
                </button>
              </div>
            )}

            {/* Description */}
            <div className="space-y-3 pb-8 border-b border-[#E5E7EB] dark:border-[#232933]">
              <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                About this place
              </h3>
              <p className="text-[15px] text-[#475569] dark:text-[#9CA3AF] leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Address */}
            <div className="space-y-3 pb-8 border-b border-[#E5E7EB] dark:border-[#232933]">
              <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                Location
              </h3>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]">
                <MapPin className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">{listing.city}</p>
                  <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">{listing.address}</p>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <section className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2">
                  <Star size={18} weight="fill" className="text-[#0F172A] dark:text-[#F3F4F6]" />
                  <span>{averageRating}</span>
                  <span className="text-[#CBD5E1] dark:text-[#323B49]">·</span>
                  <span className="tabular-nums">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
                </h3>
              </div>

              {currentUser ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="bg-white dark:bg-[#151921] p-5 sm:p-6 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] space-y-4"
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <h4 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      Share your experience
                    </h4>
                    <div className="inline-flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`text-xl focus:outline-none transition-transform hover:scale-110 p-0.5 cursor-pointer ${
                            star <= rating ? 'text-amber-500' : 'text-[#CBD5E1] dark:text-[#323B49]'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    required
                    rows={3}
                    className="w-full px-4 py-3 bg-[#F8F9FB] dark:bg-[#0E1116] border border-[#E5E7EB] dark:border-[#232933] text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#94A3B8] dark:placeholder-[#6B7280] rounded-xl focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors resize-none text-sm"
                    placeholder="Comment on rooms, food, safety or study environment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-2.5 px-6 rounded-full transition-colors text-sm disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-[#475569] dark:text-[#9CA3AF]">
                    Sign in to leave a review and help fellow students decide.
                  </p>
                  <Link
                    to="/login"
                    className="px-5 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
                  >
                    Sign in
                  </Link>
                </div>
              )}

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933]">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review.id} className="py-5 first:pt-2">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] rounded-full flex items-center justify-center font-bold text-sm">
                            {review.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm block">
                              {review.userName}
                            </span>
                            <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1">
                              <CalendarBlank size={12} weight="duotone" />
                              {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={13}
                              weight="fill"
                              className={i < review.rating ? 'text-amber-500' : 'text-[#CBD5E1] dark:text-[#323B49]'}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed text-sm pl-12">
                        {review.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10">
                    <ChatCircleDots size={32} weight="duotone" className="text-[#94A3B8] dark:text-[#6B7280] mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">No reviews yet</p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Be the first student to rate this place.</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Floating Contact & Price Card */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 shadow-elevated space-y-5">
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[#E5E7EB] dark:border-[#232933]">
                <div className="tabular-nums">
                  <span className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    ₹{listing.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-[#64748B] dark:text-[#9CA3AF] ml-1">/ month</span>
                </div>
                <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  0% Brokerage
                </span>
              </div>

              <div className="space-y-2.5">
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  type="button"
                  onClick={handleStartChat}
                  disabled={startingChat}
                  className="w-full flex items-center justify-center gap-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-3.5 px-4 rounded-xl transition-colors disabled:opacity-50 cursor-pointer text-sm"
                >
                  {startingChat ? <CircleNotch size={16} weight="bold" className="animate-spin" /> : <ChatCircleDots size={17} weight="fill" />}
                  <span>Message Owner</span>
                </motion.button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${listing.contact}`}
                    className="flex items-center justify-center gap-1.5 bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-semibold py-3 px-3 rounded-xl transition-colors text-sm"
                  >
                    <Phone size={15} weight="fill" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span>Call</span>
                  </a>

                  <a
                    href={formatWhatsAppUrl(
                      listing.contact,
                      `Hi ${listing.authorName}, I saw your listing "${listing.title}" on Studolink (${APP_CONFIG.getListingUrl(listing.id)}). Is it still available?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 font-semibold py-3 px-3 rounded-xl transition-colors text-sm"
                  >
                    <WhatsappLogo size={16} weight="fill" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <p className="text-xs text-center text-[#64748B] dark:text-[#9CA3AF]">
                Always inspect the room in daylight before paying any token deposit.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-5 right-5 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={SPRING_SNAPPY}
              src={lightboxImg}
              alt={listing.title}
              className="max-h-[86vh] max-w-full rounded-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {showPGModal && listing && (
        <PGVerificationModal
          listing={listing}
          onClose={() => setShowPGModal(false)}
          onSuccess={() => {
            setListing(prev => prev ? { ...prev, pgVerificationStatus: 'pending' } : null);
          }}
        />
      )}
    </div>
  );
}
