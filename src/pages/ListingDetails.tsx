import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Listing, Review } from '../types';
import { MapPin, Phone, User, Star, Calendar, MessageCircle, ArrowLeft, Heart, Share2, Check, MessageSquareText, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { APP_CONFIG } from '../lib/appConfig';
import { getOrCreateConversation } from '../lib/chatService';
import { toast } from 'sonner';
import { VerifiedPGBadge } from '../components/common/TrustBadge';
import { PGVerificationModal } from '../components/profile/PGVerificationModal';
import { SEOHead } from '../components/common/SEOHead';
import { formatWhatsAppUrl } from '../lib/utils';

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
        console.error("Error fetching details:", error);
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
        reviewCount: newReviewCount
      });

      setListing(prev => prev ? { ...prev, averageRating: newAverageRating, reviewCount: newReviewCount } : null);
      setComment('');
      setRating(5);
      toast.success('Review submitted');
    } catch (error) {
      console.error("Error submitting review:", error);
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
        <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-2">Listing not found</h1>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mb-6">This listing may have been removed or is pending approval.</p>
        <Link to="/search" className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold">
          Browse Listings
        </Link>
      </div>
    );
  }

  const averageRating = listing.averageRating
    ? listing.averageRating.toFixed(1)
    : (reviews.length > 0
        ? (reviews.reduce((acc, rev) => acc + rev.rating, 0) / reviews.length).toFixed(1)
        : 'New');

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
      console.error("Error toggling save:", error);
    }
  };

  const handleShare = () => {
    if (!listing) return;
    const listingUrl = APP_CONFIG.getListingUrl(listing.id);
    const shareText = `Check out "${listing.title}" (₹${listing.price.toLocaleString('en-IN')}/mo) in ${listing.city} on Studolink: ${listingUrl}`;

    if (navigator.share) {
      navigator.share({
        title: `${listing.title} - Studolink`,
        text: shareText,
        url: listingUrl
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
    if (!listing) return;
    if (!currentUser) {
      toast.info("Please login to chat with the provider");
      navigate('/login');
      return;
    }
    if (currentUser.uid === listing.authorId) {
      toast.info("This is your own listing!");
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
          image: listing.images?.[0] || '',
          city: listing.city,
        }
      );
      navigate(`/messages/${convId}`);
    } catch (e: any) {
      console.error("Chat navigation error:", e);
      toast.error("Could not initiate in-app chat. Please try again.");
    } finally {
      setStartingChat(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] pb-20 md:pb-12"
    >
      <SEOHead
        customTitle={`${listing.title} – ${listing.category} in ${listing.city} - Studolink`}
        customDescription={`Rent: ₹${listing.price.toLocaleString('en-IN')}/mo. ${listing.description.substring(0, 140)}...`}
        ogImage={listing.images?.[0]}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Accommodation',
          'name': listing.title,
          'description': listing.description,
          'address': {
            '@type': 'PostalAddress',
            'addressLocality': listing.city,
            'streetAddress': listing.address
          },
          'offers': {
            '@type': 'Offer',
            'price': String(listing.price),
            'priceCurrency': 'INR'
          }
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Link
          to={-1 as any}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {/* Main Detail Card */}
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl overflow-hidden mb-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Image Gallery */}
            <div className="bg-[#F1F5F9] dark:bg-[#1C222D] relative min-h-[300px] lg:min-h-[480px]">
              {listing.images && listing.images.length > 0 ? (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm text-[#64748B] dark:text-[#6B7280]">
                  No Image Available
                </div>
              )}

              {currentUser && (
                <button
                  onClick={toggleSave}
                  aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-white/95 dark:bg-[#151921]/95 border border-[#E5E7EB] dark:border-[#232933] shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      isSaved ? 'fill-rose-500 text-rose-500' : 'text-[#475569] dark:text-[#9CA3AF]'
                    }`}
                  />
                </button>
              )}
            </div>

            {/* Details */}
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                {/* Inline unboxed metadata */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-3">
                  <span className="uppercase tracking-wider font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    {listing.category}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {listing.city}
                  </span>
                  {listing.featured && (
                    <>
                      <span>·</span>
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">Featured</span>
                    </>
                  )}
                  {listing.isVerifiedPG && (
                    <>
                      <span>·</span>
                      <VerifiedPGBadge size="sm" />
                    </>
                  )}
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#0F172A] dark:text-[#F3F4F6] font-semibold">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    {averageRating}
                    <span className="font-normal text-[#64748B] dark:text-[#9CA3AF]">({reviews.length})</span>
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight mb-5">
                  {listing.title}
                </h1>

                {/* Owner Verification Action */}
                {currentUser && (currentUser.uid === listing.authorId || isAdmin) && (
                  <div className="mb-6 p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#475569] dark:text-[#9CA3AF]">
                      {listing.isVerifiedPG ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Verified PG listing</span>
                      ) : listing.pgVerificationStatus === 'pending' ? (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">Verification under review</span>
                      ) : (
                        <span>Apply to add an official verification mark</span>
                      )}
                    </span>
                    <button
                      onClick={() => setShowPGModal(true)}
                      className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer shrink-0"
                    >
                      {listing.isVerifiedPG ? 'View Verification' : listing.pgVerificationStatus === 'pending' ? 'Review Details' : 'Verify Listing'}
                    </button>
                  </div>
                )}

                <div className="mb-6">
                  <h2 className="text-xs font-semibold text-[#64748B] dark:text-[#6B7280] uppercase tracking-wider mb-2">
                    Description
                  </h2>
                  <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed text-[15px]">
                    {listing.description}
                  </p>
                </div>

                <div className="mb-8">
                  <h2 className="text-xs font-semibold text-[#64748B] dark:text-[#6B7280] uppercase tracking-wider mb-2">
                    Address
                  </h2>
                  <p className="text-[#0F172A] dark:text-[#F3F4F6] text-sm bg-[#F8F9FB] dark:bg-[#1C222D] p-4 rounded-xl border border-[#E5E7EB] dark:border-[#232933]">
                    {listing.address}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-6 border-b border-[#E5E7EB] dark:border-[#232933]">
                  <div>
                    <div className="text-xs font-semibold text-[#64748B] dark:text-[#6B7280] uppercase tracking-wider mb-1">
                      Monthly Rent
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                      ₹{listing.price.toLocaleString('en-IN')}
                      <span className="text-sm font-normal text-[#64748B] dark:text-[#9CA3AF]"> / mo</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] rounded-full flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#6B7280]">Listed by</div>
                      <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">{listing.authorName}</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleStartChat}
                    disabled={startingChat}
                    className="flex-1 min-w-[155px] flex items-center justify-center gap-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 cursor-pointer text-sm"
                  >
                    {startingChat ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <MessageSquareText className="h-4 w-4" />
                    )}
                    <span>Chat with Provider</span>
                  </button>

                  <a
                    href={`tel:${listing.contact}`}
                    className="flex-1 min-w-[115px] flex items-center justify-center gap-2 bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#CBD5E1] dark:border-[#323B49] font-semibold py-3 px-4 rounded-xl transition-colors text-sm"
                  >
                    <Phone className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span>Call</span>
                  </a>

                  <a
                    href={formatWhatsAppUrl(
                      listing.contact,
                      `Hi ${listing.authorName}, I saw your listing "${listing.title}" on Studolink (${APP_CONFIG.getListingUrl(listing.id)}). Is it still available?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[125px] flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 font-semibold py-3 px-4 rounded-xl transition-colors text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="px-4 py-3 rounded-xl bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] border border-[#CBD5E1] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-sm"
                    title="Share Listing Link"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400 text-xs">Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        <span className="text-xs">Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Reviews Section */}
        <section className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
              Reviews & Ratings
            </h2>
            <span className="text-sm text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          {currentUser ? (
            <form
              onSubmit={handleReviewSubmit}
              className="mb-10 bg-[#F8F9FB] dark:bg-[#1C222D] p-6 rounded-xl border border-[#E5E7EB] dark:border-[#232933]"
            >
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-4">Write a Review</h3>
              <div className="mb-4">
                <label className="block text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] uppercase tracking-wider mb-2">
                  Rating
                </label>
                <div className="inline-flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl focus:outline-none transition-transform hover:scale-110 p-0.5 cursor-pointer ${
                        star <= rating ? 'text-amber-500' : 'text-[#CBD5E1] dark:text-[#323B49]'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-5">
                <label className="block text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] uppercase tracking-wider mb-2">
                  Comment
                </label>
                <textarea
                  required
                  rows={3}
                  className="w-full px-4 py-3 bg-white dark:bg-[#151921] border border-[#CBD5E1] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] rounded-xl focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors resize-none text-sm"
                  placeholder="Share your honest experience with rooms, food, or locality..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-2.5 px-6 rounded-xl transition-colors text-sm disabled:opacity-50 cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="mb-10 bg-[#F8F9FB] dark:bg-[#1C222D] p-6 rounded-xl border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-[#475569] dark:text-[#9CA3AF]">
                Sign in to share a review and help other students decide.
              </p>
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors shrink-0"
              >
                Sign in to Review
              </Link>
            </div>
          )}

          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#F8F9FB] dark:bg-[#1C222D] p-5 rounded-xl border border-[#E5E7EB] dark:border-[#232933]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] rounded-full flex items-center justify-center font-bold text-sm">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm block">
                          {review.userName}
                        </span>
                        <div className="flex items-center text-xs text-[#64748B] dark:text-[#9CA3AF]">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-[#CBD5E1] dark:text-[#323B49]'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[#475569] dark:text-[#9CA3AF] leading-relaxed text-sm">{review.comment}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border border-dashed border-[#CBD5E1] dark:border-[#323B49] rounded-xl">
                <MessageCircle className="h-8 w-8 text-[#94A3B8] dark:text-[#6B7280] mx-auto mb-3" />
                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1">No reviews yet</h3>
                <p className="text-sm text-[#64748B] dark:text-[#9CA3AF]">Be the first to share your experience.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {showPGModal && listing && (
        <PGVerificationModal
          listing={listing}
          onClose={() => setShowPGModal(false)}
          onSuccess={() => {
            setListing(prev => prev ? { ...prev, pgVerificationStatus: 'pending' } : null);
          }}
        />
      )}
    </motion.div>
  );
}
