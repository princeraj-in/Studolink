import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLocationContext } from '../contexts/LocationContext';
import { uploadMultipleImages } from '../lib/storage';
import { MarketplaceCategory, ItemCondition } from '../types';
import { MARKETPLACE_CATEGORIES, ITEM_CONDITIONS, STATE_CITIES } from '../lib/constants';
import { createMarketplaceListing } from '../lib/marketplaceService';
import { MEDIA_ASSETS } from '../lib/mediaAssets';
import { LiquidButton } from '../components/ui/LiquidButton';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { ListingSuccessModal } from '../components/common/ListingSuccessModal';
import { SEOHead } from '../components/common/SEOHead';
import {
  Bag,
  CloudArrowUp,
  X,
  WarningCircle,
  CheckCircle,
  Phone,
  WhatsappLogo,
  CircleNotch,
  ShieldCheck,
  ChatTeardropText,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';

const inputClasses =
  'w-full px-4 py-3 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-transparent text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:bg-white dark:focus:bg-[#151921] focus:ring-2 focus:ring-[#0F766E]/20 dark:focus:ring-[#2DD4BF]/25 focus:border-[#0F766E]/40 dark:focus:border-[#2DD4BF]/40 transition-all text-sm';

const labelClasses =
  'block text-[11px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-[0.06em] mb-1.5';

export default function SellItem() {
  const [searchParams] = useSearchParams();
  const isFreeParam = searchParams.get('type') === 'free';

  const { currentUser, userProfile } = useAuth();
  const { userLocation } = useLocationContext();
  const navigate = useNavigate();

  const [title, setTitle] = useState(isFreeParam ? 'FREE: ' : '');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MarketplaceCategory>('Books & Notes');
  const [condition, setCondition] = useState<ItemCondition>('Good Condition');
  const [price, setPrice] = useState(isFreeParam ? '0' : '');
  const [originalPrice, setOriginalPrice] = useState('');
  const [city, setCity] = useState(userLocation?.city || 'Kota');
  const [area, setArea] = useState('');

  const [contactPreference, setContactPreference] = useState<'in_app_chat' | 'phone_whatsapp'>('in_app_chat');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [whatsapp, setWhatsapp] = useState(userProfile?.phone || '');
  const [allowWhatsApp, setAllowWhatsApp] = useState(true);
  const [allowDirectCall, setAllowDirectCall] = useState(true);

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdItem, setCreatedItem] = useState<{
    id: string;
    title: string;
    city: string;
    price: number;
    category: string;
    imageThumbnail?: string;
  } | null>(null);

  useEffect(() => {
    if (userLocation?.city && !city) {
      setCity(userLocation.city);
    }
  }, [userLocation?.city, city]);

  const cityOptions = Object.entries(STATE_CITIES).flatMap(([state, cities]) =>
    cities.map(c => ({ value: c, label: c, group: state }))
  );

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      if (imageFiles.length + files.length > 5) {
        setError('Maximum 5 photos allowed per listing.');
        return;
      }
      setImageFiles(prev => [...prev, ...files]);
      const newUrls = files.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...newUrls]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => {
      const targetUrl = prev[index];
      if (targetUrl) {
        URL.revokeObjectURL(targetUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) {
      setError('Please log in to list an item on the student marketplace.');
      return;
    }

    if (!title.trim() || !description.trim() || price.trim() === '' || !city) {
      setError('Please fill in all required title, price, city, and description fields.');
      return;
    }

    if (contactPreference === 'phone_whatsapp' && !phone.trim()) {
      setError('Please provide your phone number for direct contact, or select In-App Chat Only.');
      return;
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      setError('Please enter a valid selling price.');
      return;
    }

    const numOriginal = originalPrice ? Number(originalPrice) : undefined;
    if (numOriginal && numOriginal < numPrice) {
      setError('MRP / Original price should be higher than selling price.');
      return;
    }

    setLoading(true);
    setUploadProgressText('Optimizing & compressing photos...');

    try {
      let uploadedUrls: string[] = [];
      if (imageFiles.length > 0) {
        setUploadProgressText(`Compressing & uploading ${imageFiles.length} photos...`);
        const idToken = await currentUser?.getIdToken();
        uploadedUrls = await uploadMultipleImages(
          imageFiles,
          (completed, total) => {
            setUploadProgressText(`Uploaded ${completed} of ${total} photos...`);
          },
          idToken
        );
      }

      setUploadProgressText('Publishing to campus marketplace with privacy protection...');

      const nonBlobUrls = previewUrls.filter(u => !u.startsWith('blob:'));
      const finalImages = [...uploadedUrls, ...nonBlobUrls];

      if (finalImages.length === 0) {
        const categoryFallbacks: Record<string, string> = {
          'Books & Notes': MEDIA_ASSETS.marketplaceEssentials,
          'Study Furniture': MEDIA_ASSETS.studyLibrary,
          'Coolers & Fans': MEDIA_ASSETS.pgRoom,
          'Cycles & Bikes': MEDIA_ASSETS.marketplaceEssentials,
          'Electronics & Gadgets': MEDIA_ASSETS.studyLibrary,
          'Mattress & Bedding': MEDIA_ASSETS.pgRoom,
          'Other Essentials': MEDIA_ASSETS.marketplaceEssentials,
        };
        const fallbackUrl = categoryFallbacks[category] || MEDIA_ASSETS.marketplaceEssentials;
        finalImages.push(fallbackUrl);
      }

      const { id: createdId } = await createMarketplaceListing({
        title: title.trim(),
        description: description.trim(),
        price: numPrice,
        ...(numOriginal ? { originalPrice: numOriginal } : {}),
        category,
        condition,
        city,
        ...(area.trim() ? { area: area.trim() } : {}),
        images: finalImages,
        sellerId: currentUser.uid,
        sellerName: userProfile?.name || currentUser.displayName || 'Student Seller',
        sellerPhone: phone.trim(),
        whatsappNumber: whatsapp.trim() || phone.trim(),
        sellerEmail: currentUser.email || '',
        contactPreference,
        allowWhatsApp: contactPreference === 'phone_whatsapp' ? allowWhatsApp : false,
        allowDirectCall: contactPreference === 'phone_whatsapp' ? allowDirectCall : false,
        isStudentVerified: !!userProfile?.isStudentVerified,
      });

      setCreatedItem({
        id: createdId,
        title: title.trim(),
        city,
        price: numPrice,
        category,
        imageThumbnail: finalImages[0] || undefined,
      });
      setShowSuccessModal(true);
    } catch (err: any) {
      console.error('Error listing item:', err);
      setError(err.message || 'Failed to list item. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgressText('');
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setPrice(isFreeParam ? '0' : '');
    setOriginalPrice('');
    setArea('');
    setImageFiles([]);
    setPreviewUrls([]);
    setError(null);
    setShowSuccessModal(false);
    setCreatedItem(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 mb-24 md:mb-16">
      <SEOHead />
      <PersonalPageHeader
        title="Sell Student Item"
        subtitle="Sell books, cycle, cooler, study table or mattress directly to students"
        badge="Zero Commission"
        icon={Bag}
        exitUrl="/marketplace"
        backLabel="Marketplace"
      />

      <div className="bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#232933] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_8px_30px_rgba(15,23,42,0.04)] dark:shadow-none mb-8">
        <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-[#E5E7EB]/70 dark:border-[#232933]">
          <div className="w-11 h-11 rounded-2xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
            <Bag weight="duotone" className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
              Item Listing
            </h2>
            <p className="text-[#475569] dark:text-[#9CA3AF] text-sm">
              Zero commission. Reach verified students in your city directly.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-2xl bg-red-50/80 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/60 text-red-700 dark:text-red-300 text-sm flex items-center gap-2.5">
            <WarningCircle weight="duotone" className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2.5">
            <CheckCircle weight="duotone" className="w-5 h-5 shrink-0" />
            <span>Item successfully listed! Redirecting to marketplace...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={labelClasses}>Item Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Allen NEET PCB Modules + HC Verma Physics (Set of 2)"
              className={inputClasses}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as MarketplaceCategory)}
                className={`${inputClasses} cursor-pointer`}
              >
                {MARKETPLACE_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClasses}>Condition *</label>
              <select
                value={condition}
                onChange={e => setCondition(e.target.value as ItemCondition)}
                className={`${inputClasses} cursor-pointer`}
              >
                {ITEM_CONDITIONS.map(cond => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Selling Price (₹) *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-[#64748B] dark:text-[#9CA3AF] font-semibold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  required
                  min="0"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  placeholder="e.g. 1500"
                  className={`${inputClasses} pl-8 tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Original MRP (₹) (Optional)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-[#64748B] dark:text-[#9CA3AF] font-semibold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="0"
                  value={originalPrice}
                  onChange={e => setOriginalPrice(e.target.value)}
                  placeholder="e.g. 4500 (shows discount %)"
                  className={`${inputClasses} pl-8 tabular-nums`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Student Hub / City *</label>
              <div className="bg-[#F8F9FB] dark:bg-[#1C222D] rounded-2xl border border-transparent focus-within:bg-white dark:focus-within:bg-[#151921] focus-within:border-[#0F766E]/40 dark:focus-within:border-[#2DD4BF]/40 focus-within:ring-2 focus-within:ring-[#0F766E]/20 dark:focus-within:ring-[#2DD4BF]/25 transition-all">
                <SearchableSelect
                  options={cityOptions}
                  value={city}
                  onChange={setCity}
                  placeholder="Select city..."
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className={labelClasses}>Local Area / Landmark</label>
              <input
                type="text"
                value={area}
                onChange={e => setArea(e.target.value)}
                placeholder="e.g. Landmark City, Kunhari / Boring Rd"
                className={inputClasses}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>Description & Details *</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Mention edition, months used, working condition, accessories included, and pickup details..."
              className={`${inputClasses} resize-none`}
            />
          </div>

          {/* Privacy-First Contact Section */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                  Contact & Privacy Preference
                </span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                Phone protected by default
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setContactPreference('in_app_chat')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  contactPreference === 'in_app_chat'
                    ? 'bg-white dark:bg-[#151921] border-[#0F766E] dark:border-[#2DD4BF] shadow-xs'
                    : 'bg-white/60 dark:bg-[#151921]/60 border-transparent hover:bg-white dark:hover:bg-[#151921]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <ChatTeardropText weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    In-App Chat Only
                  </span>
                </div>
                <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                  Buyers chat inside Studolink. Your phone number stays completely private.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setContactPreference('phone_whatsapp')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  contactPreference === 'phone_whatsapp'
                    ? 'bg-white dark:bg-[#151921] border-[#0F766E] dark:border-[#2DD4BF] shadow-xs'
                    : 'bg-white/60 dark:bg-[#151921]/60 border-transparent hover:bg-white dark:hover:bg-[#151921]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Phone weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    In-App + Direct Contact
                  </span>
                </div>
                <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                  Lets logged-in students call or WhatsApp via secured private records.
                </p>
              </button>
            </div>

            {contactPreference === 'phone_whatsapp' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4 pt-3 border-t border-[#E5E7EB]/70 dark:border-[#232933]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClasses}>Phone Number *</label>
                    <div className="relative">
                      <Phone weight="duotone" className="w-4 h-4 absolute left-3.5 top-3.5 text-[#64748B] dark:text-[#9CA3AF]" />
                      <input
                        type="tel"
                        required={contactPreference === 'phone_whatsapp'}
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className={`${inputClasses} bg-white dark:bg-[#151921] pl-10 tabular-nums`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClasses}>WhatsApp Number (Optional)</label>
                    <div className="relative">
                      <WhatsappLogo weight="duotone" className="w-4 h-4 absolute left-3.5 top-3.5 text-emerald-600 dark:text-emerald-400" />
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={e => setWhatsapp(e.target.value)}
                        placeholder="Defaults to phone number"
                        className={`${inputClasses} bg-white dark:bg-[#151921] pl-10 tabular-nums`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-xs text-[#475569] dark:text-[#9CA3AF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowWhatsApp}
                      onChange={e => setAllowWhatsApp(e.target.checked)}
                      className="rounded border-[#CBD5E1] dark:border-[#323B49] accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
                    />
                    <span>Allow logged-in students to send WhatsApp inquiries</span>
                  </label>

                  <label className="flex items-center gap-2.5 text-xs text-[#475569] dark:text-[#9CA3AF] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowDirectCall}
                      onChange={e => setAllowDirectCall(e.target.checked)}
                      className="rounded border-[#CBD5E1] dark:border-[#323B49] accent-[#0F766E] dark:accent-[#2DD4BF] cursor-pointer"
                    />
                    <span>Allow logged-in students to make direct phone calls</span>
                  </label>
                </div>
              </motion.div>
            )}
          </div>

          {/* Photo Upload Section */}
          <div>
            <label className={labelClasses}>Item Photos (Up to 5)</label>
            <div className="p-8 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-all text-center relative bg-[#F8F9FB] dark:bg-[#1C222D]/60 group">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center pointer-events-none">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#151921] shadow-xs flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <CloudArrowUp weight="duotone" className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" />
                </div>
                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6]">
                  <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Click or drag photos</span> here
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
                  PNG, JPG or WEBP (Max 5MB each)
                </p>
              </div>
            </div>

            {previewUrls.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {previewUrls.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#E5E7EB]/80 dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D]"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove photo"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#0F172A]/75 backdrop-blur-xs text-white hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X weight="bold" className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-5 border-t border-[#E5E7EB]/70 dark:border-[#232933] flex items-center justify-end gap-3">
            <Link
              to="/marketplace"
              className="px-5 py-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] font-medium text-sm transition-colors"
            >
              Cancel
            </Link>
            <LiquidButton
              type="submit"
              disabled={loading}
              variant="primary"
              className="px-6 py-2.5 rounded-full font-semibold text-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <CircleNotch weight="bold" className="w-4 h-4 animate-spin" />
                  <span>{uploadProgressText || 'Publishing Item...'}</span>
                </>
              ) : (
                <span>Post Listing on Marketplace</span>
              )}
            </LiquidButton>
          </div>
        </form>
      </div>

      {createdItem && (
        <ListingSuccessModal
          isOpen={showSuccessModal}
          onClose={() => {
            setShowSuccessModal(false);
            navigate('/marketplace');
          }}
          type="marketplace"
          itemId={createdItem.id}
          itemTitle={createdItem.title}
          city={createdItem.city}
          price={createdItem.price}
          category={createdItem.category}
          imageThumbnail={createdItem.imageThumbnail}
          onAddAnother={handleResetForm}
        />
      )}
    </div>
  );
}
