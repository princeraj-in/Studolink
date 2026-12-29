import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { uploadMultipleImages } from '../lib/storage';
import { Listing } from '../types';
import {
  CloudArrowUp,
  X,
  Tag,
  MapPin,
  CircleNotch,
  ShieldCheck,
  Buildings,
  WarningCircle,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { CATEGORIES, STATE_CITIES } from '../lib/constants';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { useLocationContext } from '../contexts/LocationContext';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { ListingSuccessModal } from '../components/common/ListingSuccessModal';

const inputClasses =
  'w-full px-4 py-3 bg-[#F8F9FB] dark:bg-[#1C222D] border border-transparent text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] rounded-2xl focus:outline-none focus:bg-white dark:focus:bg-[#151921] focus:ring-2 focus:ring-[#0F766E]/20 dark:focus:ring-[#2DD4BF]/25 focus:border-[#0F766E]/40 dark:focus:border-[#2DD4BF]/40 transition-all text-sm';

const labelClasses =
  'block text-[11px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-[0.06em] mb-2';

export default function AddListing() {
  const { currentUser, userProfile } = useAuth();
  const { userLocation } = useLocationContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PG');
  const [city, setCity] = useState(userLocation?.city || '');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [contact, setContact] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdListing, setCreatedListing] = useState<{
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

  const categoryOptions = CATEGORIES.map(cat => ({ value: cat, label: cat }));
  const cityOptions = Object.entries(STATE_CITIES).flatMap(([state, cities]) =>
    cities.map(c => ({ value: c, label: c, group: state }))
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      setImages(prev => [...prev, ...filesArray]);
      const newPreviewUrls = filesArray.map(file => URL.createObjectURL(file));
      setImagePreviewUrls(prev => [...prev, ...newPreviewUrls]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile) {
      setError('User profile not found. Please log in again.');
      return;
    }
    if (!category) {
      setError('Please select a category');
      return;
    }
    if (!city) {
      setError('Please select a city');
      return;
    }

    setLoading(true);
    setError('');
    setUploadProgressText('Optimizing & preparing photos...');

    try {
      let uploadedImageUrls: string[] = [];
      if (images.length > 0) {
        setUploadProgressText(`Compressing & uploading ${images.length} photos...`);
        const idToken = await currentUser.getIdToken();
        uploadedImageUrls = await uploadMultipleImages(
          images,
          (completed, total) => {
            setUploadProgressText(`Uploaded ${completed} of ${total} photos...`);
          },
          idToken
        );
      }

      setUploadProgressText('Saving listing for verification...');

      const newListing: Omit<Listing, 'id'> = {
        title: title.trim(),
        description: description.trim(),
        category,
        city,
        address: address.trim(),
        price: Number(price),
        contact: contact.trim(),
        images: uploadedImageUrls,
        status: 'pending',
        featured: false,
        authorId: currentUser.uid,
        authorName: userProfile.name || currentUser.displayName || 'Studolink Host',
        createdAt: Date.now(),
      };

      const docRef = await addDoc(collection(db, 'listings'), newListing);

      setCreatedListing({
        id: docRef.id,
        title: title.trim(),
        city,
        price: Number(price),
        category,
        imageThumbnail: uploadedImageUrls[0] || undefined,
      });
      setShowSuccessModal(true);
    } catch (err: any) {
      console.error('Error adding listing:', err);
      setError(err.message || 'Failed to submit listing. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgressText('');
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setPrice('');
    setAddress('');
    setContact('');
    setImages([]);
    setImagePreviewUrls([]);
    setError('');
    setShowSuccessModal(false);
    setCreatedListing(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pb-24 md:pb-12"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <PersonalPageHeader
          title="Add New Listing"
          subtitle="List student PG, hostel, silent library, or mess facility for free"
          badge="Host Portal"
          icon={Buildings}
          exitUrl="/profile"
          backLabel="Profile"
        />

        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#232933] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_8px_30px_rgba(15,23,42,0.04)] dark:shadow-none"
        >
          <div className="mb-8 pb-5 border-b border-[#E5E7EB]/70 dark:border-[#232933]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
              Property Details
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#9CA3AF]">
              Provide clear, accurate information so students can reach you faster.
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50/80 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/60 text-red-700 dark:text-red-300 px-4 py-3 rounded-2xl text-sm flex items-center gap-2.5">
              <WarningCircle weight="duotone" className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClasses}>Title</label>
                <input
                  type="text"
                  required
                  className={inputClasses}
                  placeholder="e.g., Sunrise Boys PG near Allen"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div className="relative z-30">
                <label className={labelClasses}>Category</label>
                <div className="bg-[#F8F9FB] dark:bg-[#1C222D] rounded-2xl border border-transparent focus-within:bg-white dark:focus-within:bg-[#151921] focus-within:border-[#0F766E]/40 dark:focus-within:border-[#2DD4BF]/40 focus-within:ring-2 focus-within:ring-[#0F766E]/20 dark:focus-within:ring-[#2DD4BF]/25 transition-all">
                  <SearchableSelect
                    options={categoryOptions}
                    value={category}
                    onChange={setCategory}
                    placeholder="Select Category"
                    icon={<Tag weight="duotone" className="h-4 w-4 text-[#64748B] dark:text-[#9CA3AF]" />}
                  />
                </div>
              </div>

              <div className="relative z-20">
                <label className={labelClasses}>City</label>
                <div className="bg-[#F8F9FB] dark:bg-[#1C222D] rounded-2xl border border-transparent focus-within:bg-white dark:focus-within:bg-[#151921] focus-within:border-[#0F766E]/40 dark:focus-within:border-[#2DD4BF]/40 focus-within:ring-2 focus-within:ring-[#0F766E]/20 dark:focus-within:ring-[#2DD4BF]/25 transition-all">
                  <SearchableSelect
                    options={cityOptions}
                    value={city}
                    onChange={setCity}
                    placeholder="Select City"
                    icon={<MapPin weight="duotone" className="h-4 w-4 text-[#64748B] dark:text-[#9CA3AF]" />}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClasses}>Description</label>
                <textarea
                  required
                  rows={5}
                  className={`${inputClasses} resize-none`}
                  placeholder="Describe rooms, meals, Wi-Fi, study space, rules, and nearby landmarks..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClasses}>Full Address</label>
                <textarea
                  required
                  rows={3}
                  className={`${inputClasses} resize-none`}
                  placeholder="Enter complete address with landmark"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClasses}>Price (₹ per month)</label>
                <input
                  type="number"
                  required
                  min="0"
                  className={`${inputClasses} tabular-nums`}
                  placeholder="e.g., 5500"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>

              <div>
                <label className={labelClasses}>Contact Number</label>
                <input
                  type="text"
                  required
                  className={`${inputClasses} tabular-nums`}
                  placeholder="e.g., +91 9876543210"
                  value={contact}
                  onChange={e => setContact(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClasses}>Photos</label>
                <label
                  htmlFor="file-upload"
                  className="mt-1 flex flex-col items-center justify-center px-6 py-10 border border-[#E5E7EB] dark:border-[#232933] rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-all cursor-pointer text-center group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#151921] shadow-xs flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
                    <CloudArrowUp weight="duotone" className="h-6 w-6 text-[#0F766E] dark:text-[#2DD4BF]" />
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6]">
                    <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Click to upload photos</span> or drag and drop
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#9CA3AF]">PNG, JPG, WEBP up to 5MB each</p>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>

                {imagePreviewUrls.length > 0 && (
                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {imagePreviewUrls.map((url, index) => (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={index}
                        className="relative group rounded-2xl overflow-hidden border border-[#E5E7EB]/80 dark:border-[#232933] aspect-[4/3] bg-[#F1F5F9] dark:bg-[#1C222D]"
                      >
                        <img
                          src={url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          aria-label="Remove photo"
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0F172A]/75 backdrop-blur-xs text-white hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X weight="bold" className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E7EB]/70 dark:border-[#232933] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] flex items-center gap-2">
                <ShieldCheck weight="duotone" className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                <span>Listings are reviewed within 12–24 hours before going live.</span>
              </p>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="px-5 py-2.5 rounded-full text-sm font-medium text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-2.5 px-6 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm cursor-pointer"
                >
                  {loading ? (
                    <>
                      <CircleNotch weight="bold" className="w-4 h-4 animate-spin" />
                      <span>{uploadProgressText || 'Submitting...'}</span>
                    </>
                  ) : (
                    <span>Submit for Verification</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>

      {createdListing && (
        <ListingSuccessModal
          isOpen={showSuccessModal}
          onClose={() => {
            setShowSuccessModal(false);
            navigate('/my-listings');
          }}
          type="accommodation"
          itemId={createdListing.id}
          itemTitle={createdListing.title}
          city={createdListing.city}
          price={createdListing.price}
          category={createdListing.category}
          imageThumbnail={createdListing.imageThumbnail}
          onAddAnother={handleResetForm}
        />
      )}
    </motion.div>
  );
}
