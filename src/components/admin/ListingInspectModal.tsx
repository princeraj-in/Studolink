import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, CheckCircle, XCircle, Star, Phone, MapPin,
  IndianRupee, User, Edit, Building2, CheckCircle2, Lock, RefreshCw
} from 'lucide-react';
import { Listing, PGVerificationData } from '../../types';
import { VerifiedPGBadge } from '../common/TrustBadge';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface ListingInspectModalProps {
  listing: Listing | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onToggleFeatured: (id: string, current: boolean) => void;
  onEdit: (id: string) => void;
  onApprovePGVerification?: (id: string) => void;
  onRejectPGVerification?: (id: string) => void;
}

export const ListingInspectModal: React.FC<ListingInspectModalProps> = ({
  listing,
  onClose,
  onApprove,
  onReject,
  onToggleFeatured,
  onEdit,
  onApprovePGVerification,
  onRejectPGVerification,
}) => {
  const [privateVerificationData, setPrivateVerificationData] = useState<PGVerificationData | null>(null);
  const [loadingPrivate, setLoadingPrivate] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchPrivateListingDoc = async () => {
      if (!listing?.id) return;
      setLoadingPrivate(true);
      try {
        const privateRef = doc(db, 'listings', listing.id, 'private', 'verification');
        const snap = await getDoc(privateRef);
        if (snap.exists() && isMounted) {
          setPrivateVerificationData(snap.data() as PGVerificationData);
        } else if (isMounted) {
          setPrivateVerificationData(listing.pgVerificationData || null);
        }
      } catch (err) {
        console.warn('Could not load private listing verification for admin:', err);
        if (isMounted) {
          setPrivateVerificationData(listing.pgVerificationData || null);
        }
      } finally {
        if (isMounted) setLoadingPrivate(false);
      }
    };
    fetchPrivateListingDoc();
    return () => {
      isMounted = false;
    };
  }, [listing?.id, listing?.pgVerificationData]);

  if (!listing) return null;

  const activeVerificationData = privateVerificationData || listing.pgVerificationData;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          className="relative w-full max-w-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl overflow-hidden shadow-2xl z-10 my-8"
        >
          {/* Modal Header */}
          <div className="p-5 sm:p-6 border-b border-[#E5E7EB] dark:border-[#232933] flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap text-xs">
                <span
                  className={`font-semibold uppercase tracking-wide ${
                    listing.status === 'approved'
                      ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                      : listing.status === 'rejected'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {listing.status}
                </span>
                <span className="text-[#CBD5E1] dark:text-[#323B49]">·</span>
                <span className="text-[#475569] dark:text-[#9CA3AF] font-medium">
                  {listing.category}
                </span>
                {listing.featured && (
                  <>
                    <span className="text-[#CBD5E1] dark:text-[#323B49]">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                      <Star className="w-3 h-3 fill-current" /> Featured
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6] leading-tight">
                {listing.title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar">

            {/* Gallery */}
            {listing.images && listing.images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {listing.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-video rounded-xl overflow-hidden border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D]"
                  >
                    <img
                      src={img}
                      alt={`Photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-28 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-dashed border-[#CBD5E1] dark:border-[#323B49] flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] text-xs">
                No images attached to this listing
              </div>
            )}

            {/* Quick Meta Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
                <div className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-1 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" /> Price
                </div>
                <div className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                  ₹{listing.price.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-normal text-[#64748B] dark:text-[#9CA3AF]">/mo</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
                <div className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" /> Location
                </div>
                <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {listing.city}
                </div>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">{listing.address}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
                <div className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-1 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" /> Submitted By
                </div>
                <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {listing.authorName}
                </div>
                <div className="flex items-center gap-1 text-xs text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 tabular-nums">
                  <Phone className="w-3 h-3" /> {listing.contact}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF]">
                Description
              </h4>
              <p className="text-sm text-[#334155] dark:text-[#D1D5DB] whitespace-pre-line leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Verified PG Verification Section */}
            <div className="p-5 rounded-xl bg-[#0F766E]/5 dark:bg-[#2DD4BF]/5 border border-[#0F766E]/20 dark:border-[#2DD4BF]/20 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]">
                    <Building2 className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                        Verified PG Review
                      </h4>
                      {listing.isVerifiedPG && <VerifiedPGBadge size="sm" />}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                      Zero brokerage · Daylight inspection · Sub-meter rate
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-semibold ${
                    listing.isVerifiedPG
                      ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                      : listing.pgVerificationStatus === 'pending'
                      ? 'text-amber-700 dark:text-amber-400'
                      : listing.pgVerificationStatus === 'rejected'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#64748B] dark:text-[#9CA3AF]'
                  }`}
                >
                  {listing.isVerifiedPG
                    ? 'Verified active'
                    : listing.pgVerificationStatus === 'pending'
                    ? 'Pending review'
                    : listing.pgVerificationStatus === 'rejected'
                    ? 'Rejected'
                    : 'Not applied'}
                </span>
              </div>

              {loadingPrivate ? (
                <div className="flex items-center justify-center p-5 bg-white dark:bg-[#151921] rounded-lg border border-[#E5E7EB] dark:border-[#232933] text-[#64748B] dark:text-[#9CA3AF] gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span className="text-xs">Loading verification document...</span>
                </div>
              ) : activeVerificationData ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#0F766E] dark:text-[#2DD4BF] font-medium flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>{privateVerificationData ? 'Private verification storage' : 'Legacy document'}</span>
                    </span>
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">
                      ID Type: {activeVerificationData.ownerGovtIdType || 'Electricity Bill'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white dark:bg-[#151921] p-3.5 rounded-lg border border-[#E5E7EB] dark:border-[#232933]">
                    <div>
                      <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Consumer / CA No.</span>
                      <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                        {activeVerificationData.electricityConsumerNumber || 'Not provided'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Declared Electricity Rate</span>
                      <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold tabular-nums">
                        ₹{activeVerificationData.subMeterRateDeclared || 8} / unit
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Caretaker</span>
                      <span className="text-[#0F172A] dark:text-[#F3F4F6] font-medium">
                        {activeVerificationData.caretakerName || listing.authorName} ({activeVerificationData.caretakerPhone || listing.contact})
                      </span>
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Submitted</span>
                      <span className="text-[#475569] dark:text-[#9CA3AF] tabular-nums">
                        {activeVerificationData.submittedAt ? new Date(activeVerificationData.submittedAt).toLocaleDateString('en-IN') : 'Recent'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] italic">
                  No separate verification documents submitted yet by the owner.
                </p>
              )}

              {(onApprovePGVerification || onRejectPGVerification) && (
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#0F766E]/15 dark:border-[#2DD4BF]/15">
                  {onRejectPGVerification && (listing.isVerifiedPG || listing.pgVerificationStatus === 'pending') && (
                    <button
                      type="button"
                      onClick={() => onRejectPGVerification(listing.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {listing.isVerifiedPG ? 'Revoke Badge' : 'Reject Verification'}
                    </button>
                  )}

                  {onApprovePGVerification && !listing.isVerifiedPG && (
                    <button
                      type="button"
                      onClick={() => onApprovePGVerification(listing.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Verified PG</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Technical details */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-[#6B7280] pt-2 border-t border-[#E5E7EB] dark:border-[#232933] tabular-nums">
              <span>ID: <code className="font-mono">{listing.id}</code></span>
              <span>Submitted: {new Date(listing.createdAt).toLocaleString()}</span>
            </div>

          </div>

          {/* Action Footer */}
          <div className="p-4 sm:p-5 border-t border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D]/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleFeatured(listing.id, listing.featured)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  listing.featured
                    ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/50'
                    : 'bg-white dark:bg-[#151921] text-[#475569] dark:text-[#9CA3AF] border-[#E5E7EB] dark:border-[#323B49] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${listing.featured ? 'fill-current' : ''}`} />
                <span>{listing.featured ? 'Featured' : 'Feature'}</span>
              </button>

              <button
                onClick={() => onEdit(listing.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {listing.status !== 'rejected' && (
                <button
                  onClick={() => {
                    onReject(listing.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              )}

              {listing.status !== 'approved' && (
                <button
                  onClick={() => {
                    onApprove(listing.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Approve Listing</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
