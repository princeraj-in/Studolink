import React, { useState, useEffect } from 'react';
import { X, Buildings, ShieldCheck, CheckCircle, Clock } from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { doc, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { toast } from 'sonner';
import { Listing, PGVerificationData } from '../../types';

interface PGVerificationModalProps {
  listing: Listing;
  onClose: () => void;
  onSuccess?: () => void;
}

const inputClasses =
  'w-full px-4 py-2.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#2A3240] text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#94A3B8] text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:focus:ring-[#2DD4BF]/15 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors';

export const PGVerificationModal: React.FC<PGVerificationModalProps> = ({
  listing,
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();

  const [consumerNumber, setConsumerNumber] = useState(
    listing.pgVerificationData?.electricityConsumerNumber || ''
  );
  const [subMeterRate, setSubMeterRate] = useState<number>(
    listing.pgVerificationData?.subMeterRateDeclared || 8
  );
  const [caretakerName, setCaretakerName] = useState(
    listing.pgVerificationData?.caretakerName || listing.authorName || ''
  );
  const [caretakerPhone, setCaretakerPhone] = useState(
    listing.pgVerificationData?.caretakerPhone || listing.contact || ''
  );
  const [idType, setIdType] = useState(
    listing.pgVerificationData?.ownerGovtIdType || 'Electricity Bill (Latest)'
  );
  const [inspectionAgreement, setInspectionAgreement] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const existingStatus = listing.pgVerificationStatus;
  const isAlreadyVerified = listing.isVerifiedPG || existingStatus === 'verified';
  const isPending = existingStatus === 'pending';

  useEffect(() => {
    let isMounted = true;
    const fetchPrivateData = async () => {
      if (!listing?.id) return;
      try {
        const privateRef = doc(db, 'listings', listing.id, 'private', 'verification');
        const snap = await getDoc(privateRef);
        if (snap.exists() && isMounted) {
          const data = snap.data() as PGVerificationData;
          if (data.electricityConsumerNumber) setConsumerNumber(data.electricityConsumerNumber);
          if (data.subMeterRateDeclared) setSubMeterRate(data.subMeterRateDeclared);
          if (data.caretakerName) setCaretakerName(data.caretakerName);
          if (data.caretakerPhone) setCaretakerPhone(data.caretakerPhone);
          if (data.ownerGovtIdType) setIdType(data.ownerGovtIdType);
        }
      } catch (err) {
        console.warn('Could not load private listing verification doc:', err);
      }
    };
    fetchPrivateData();
    return () => {
      isMounted = false;
    };
  }, [listing?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please login first');
      return;
    }
    if (!consumerNumber.trim()) {
      toast.error('Please enter property electricity bill / consumer number.');
      return;
    }
    if (!inspectionAgreement) {
      toast.error('Please agree to allow daylight physical inspection.');
      return;
    }

    setIsSubmitting(true);
    try {
      const fullVerificationPayload: PGVerificationData = {
        electricityConsumerNumber: consumerNumber.trim(),
        subMeterRateDeclared: Number(subMeterRate),
        caretakerName: caretakerName.trim(),
        caretakerPhone: caretakerPhone.trim(),
        ownerGovtIdType: idType,
        physicalInspectionDone: false,
        submittedAt: Date.now(),
      };

      const privateListingVerificationRef = doc(db, 'listings', listing.id, 'private', 'verification');
      await setDoc(privateListingVerificationRef, fullVerificationPayload);

      const safePublicSummary = {
        subMeterRateDeclared: Number(subMeterRate),
        submittedAt: Date.now(),
      };

      await updateDoc(doc(db, 'listings', listing.id), {
        pgVerificationStatus: 'pending',
        pgVerificationData: safePublicSummary,
      });

      toast.success(
        language === 'hi'
          ? 'सत्यापन अनुरोध सबमिट हुआ! हमारी टीम 24 घंटे में जांच कर बैज सक्रिय करेगी।'
          : 'PG verification request submitted! Our team will review within 24 hours.'
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Error submitting PG verification:', err);
      toast.error('Failed to submit PG verification: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 dark:bg-black/70 backdrop-blur-sm">
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" weight="bold" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="w-11 h-11 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
            <Buildings className="w-5 h-5" weight="duotone" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              {language === 'hi' ? 'सत्यापित पीजी बैज आवेदन' : 'Apply for verified PG badge'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate">{listing.title}</p>
          </div>
        </div>

        {isAlreadyVerified ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" weight="fill" />
            <div>
              <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                Property is verified
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Your trust badge is live on search cards &amp; details page.
              </p>
            </div>
          </div>
        ) : isPending ? (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" weight="duotone" />
            <div>
              <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                Verification under review
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Submitted on{' '}
                {listing.pgVerificationData?.submittedAt
                  ? new Date(listing.pgVerificationData.submittedAt).toLocaleDateString()
                  : 'recently'}
                .
              </p>
            </div>
          </div>
        ) : null}

        <div className="p-4 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs text-[#475569] dark:text-[#9CA3AF] space-y-2">
          <h4 className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" weight="duotone" />
            Verification criteria
          </h4>
          <ul className="space-y-1 list-disc list-inside leading-relaxed">
            <li>Verified listings get higher visibility and more direct student calls.</li>
            <li>Zero brokerage — direct owner contact only.</li>
            <li>Clear sub-meter electricity tariff disclosure (standard ₹7–₹10/unit).</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] block">
                Electricity Consumer / K-Number *
              </label>
              <input
                type="text"
                required
                value={consumerNumber}
                onChange={(e) => setConsumerNumber(e.target.value)}
                placeholder="e.g. 1029384756"
                className={`${inputClasses} tabular-nums`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] block">
                Sub-Meter Rate (₹ / Unit) *
              </label>
              <input
                type="number"
                min={5}
                max={15}
                required
                value={subMeterRate}
                onChange={(e) => setSubMeterRate(Number(e.target.value))}
                className={`${inputClasses} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] block">
                Caretaker / Owner Name
              </label>
              <input
                type="text"
                value={caretakerName}
                onChange={(e) => setCaretakerName(e.target.value)}
                placeholder="Owner full name"
                className={inputClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] block">
                Verification Phone
              </label>
              <input
                type="tel"
                value={caretakerPhone}
                onChange={(e) => setCaretakerPhone(e.target.value)}
                placeholder="10-digit number"
                className={`${inputClasses} tabular-nums`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] block">
              Ownership Proof Document
            </label>
            <select value={idType} onChange={(e) => setIdType(e.target.value)} className={inputClasses}>
              <option value="Electricity Bill (Latest)">Electricity Bill (Latest 3 Months)</option>
              <option value="Municipal House Tax Receipt">Municipal / Property Tax Slip</option>
              <option value="Owner Aadhaar / Land Deed">Owner Aadhaar &amp; Property Record</option>
              <option value="Commercial Hostel License">Commercial Hostel License</option>
            </select>
          </div>

          <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] cursor-pointer">
            <input
              type="checkbox"
              checked={inspectionAgreement}
              onChange={(e) => setInspectionAgreement(e.target.checked)}
              className="mt-0.5 rounded accent-[#0F766E] dark:accent-[#2DD4BF]"
            />
            <span className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
              I certify all uploaded room photos are genuine and agree to daylight inspection if requested.
            </span>
          </label>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E2E8F0] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-2/3 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" weight="duotone" />
              <span>
                {isSubmitting ? 'Submitting…' : isPending ? 'Update application' : 'Submit verification'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
