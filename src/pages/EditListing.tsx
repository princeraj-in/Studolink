import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { uploadImage } from '../lib/storage';
import { Listing } from '../types';
import {
  CloudArrowUp,
  X,
  Tag,
  MapPin,
  Buildings,
  WarningCircle,
  CircleNotch,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { CATEGORIES, STATE_CITIES } from '../lib/constants';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';

const inputClasses =
  'w-full px-4 py-3 bg-[#F8F9FB] dark:bg-[#1C222D] border border-transparent text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] rounded-2xl focus:outline-none focus:bg-white dark:focus:bg-[#151921] focus:ring-2 focus:ring-[#0F766E]/20 dark:focus:ring-[#2DD4BF]/25 focus:border-[#0F766E]/40 dark:focus:border-[#2DD4BF]/40 transition-all text-sm';

const labelClasses =
  'block text-[11px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-[0.06em] mb-2';

export default function EditListing() {
  const { id } = useParams<{ id: string }>();
  const { currentUser, userProfile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PG');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [contact, setContact] = useState('');
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviewUrls, setNewImagePreviewUrls] = useState<string[]>([]);

  const categoryOptions = CATEGORIES.map(cat => ({ value: cat, label: cat }));
  const cityOptions = Object.entries(STATE_CITIES).flatMap(([state, cities]) =>
    cities.map(c => ({ value: c, label: c, group: state }))
  );

  useEffect(() => {
    const fetchListing = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'listings', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as Listing;
          if (currentUser?.uid !== data.authorId && !isAdmin) {
            navigate('/');
            return;
          }
          setTitle(data.title);
          setDescription(data.description);
          setCategory(data.category);
          setCity(data.city);
          setAddress(data.address);
          setPrice(data.price.toString());
          setContact(data.contact);
          setExistingImages(data.images || []);
        } else {
          setError('Listing not found');
        }
      } catch (err) {
        console.error('Error fetching listing:', err);
        setError('Failed to load listing');
      } finally {
        setFetching(false);
      }
    };
    fetchListing();
  }, [id, currentUser, userProfile, isAdmin, navigate]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      setNewImages(prev => [...prev, ...filesArray]);
      const newPreviewUrls = filesArray.map(file => URL.createObjectURL(file));
      setNewImagePreviewUrls(prev => [...prev, ...newPreviewUrls]);
    }
  };

  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile || !id) {
      setError('User profile or listing ID not found.');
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

    try {
      const uploadedImageUrls: string[] = [];
      for (const image of newImages) {
        const downloadUrl = await uploadImage(image);
        if (downloadUrl) {
          uploadedImageUrls.push(downloadUrl);
        }
      }

      const finalImages = [...existingImages, ...uploadedImageUrls];

      await updateDoc(doc(db, 'listings', id), {
        title,
        description,
        category,
        city,
        address,
        price: Number(price),
        contact,
        images: finalImages,
      });

      navigate(-1);
    } catch (err: any) {
      console.error('Error updating listing:', err);
      setError(err.message || 'Failed to update listing');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <CircleNotch weight="bold" className="w-8 h-8 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pb-24 md:pb-12"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <PersonalPageHeader
          title="Edit Listing"
          subtitle={`Editing details for: ${title || 'Accommodation'}`}
          badge="Host Portal"
          icon={Buildings}
          exitUrl="/my-listings"
          backLabel="My Listings"
        />

        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-[#151921] border border-[#E5E7EB]/80 dark:border-[#232933] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-[0_8px_30px_rgba(15,23,42,0.04)] dark:shadow-none"
        >
          <div className="mb-8 pb-5 border-b border-[#E5E7EB]/70 dark:border-[#232933]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
              Update Property Details
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#9CA3AF]">
              Keep your pricing, photos, and contact info up to date.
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
                  placeholder="Describe your listing in detail..."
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
                  placeholder="Enter complete address"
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
                  placeholder="e.g., 5000"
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
                  htmlFor="edit-file-upload"
                  className="mt-1 flex flex-col items-center justify-center px-6 py-10 border border-[#E5E7EB] dark:border-[#232933] rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-all cursor-pointer text-center group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#151921] shadow-xs flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
                    <CloudArrowUp weight="duotone" className="h-6 w-6 text-[#0F766E] dark:text-[#2DD4BF]" />
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6]">
                    <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Upload new photos</span> or drag and drop
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#9CA3AF]">PNG, JPG, WEBP up to 5MB each</p>
                  <input
                    id="edit-file-upload"
                    name="edit-file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>

                {existingImages.length > 0 && (
                  <div className="mt-6">
                    <p className={labelClasses}>Existing Photos</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {existingImages.map((url, index) => (
                        <div
                          key={index}
                          className="relative rounded-2xl overflow-hidden border border-[#E5E7EB]/80 dark:border-[#232933] aspect-[4/3] bg-[#F1F5F9] dark:bg-[#1C222D]"
                        >
                          <img
                            src={url}
                            alt={`Existing ${index + 1}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            aria-label="Remove existing photo"
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0F172A]/75 backdrop-blur-xs text-white hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X weight="bold" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {newImagePreviewUrls.length > 0 && (
                  <div className="mt-6">
                    <p className={labelClasses}>New Photos</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {newImagePreviewUrls.map((url, index) => (
                        <div
                          key={index}
                          className="relative rounded-2xl overflow-hidden border border-[#E5E7EB]/80 dark:border-[#232933] aspect-[4/3] bg-[#F1F5F9] dark:bg-[#1C222D]"
                        >
                          <img
                            src={url}
                            alt={`New Preview ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeNewImage(index)}
                            aria-label="Remove new photo"
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0F172A]/75 backdrop-blur-xs text-white hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X weight="bold" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E5E7EB]/70 dark:border-[#232933] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold py-2.5 px-6 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm cursor-pointer"
              >
                {loading ? (
                  <>
                    <CircleNotch weight="bold" className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
}
