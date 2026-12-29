import React, { useState, useEffect } from 'react';
import { RoommateProfile, RoomType, StudyHabit, DietHabit } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLocationContext } from '../../contexts/LocationContext';
import { saveRoommateProfile } from '../../lib/roommateService';
import { motion } from 'motion/react';
import { X, BedDouble, Loader2 } from 'lucide-react';
import { ALL_CITIES } from '../../lib/constants';
import { toast } from 'sonner';

interface RoommateModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProfile?: RoommateProfile | null;
  onSaved: (savedProfile: RoommateProfile) => void;
}

const inputClasses =
  'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 dark:focus:ring-[#2DD4BF]/20 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors';

const labelClasses =
  'block text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] mb-1';

export function RoommateModal({ isOpen, onClose, existingProfile, onSaved }: RoommateModalProps) {
  const { currentUser, userProfile } = useAuth();
  const { userLocation } = useLocationContext();

  const [userName, setUserName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [targetExam, setTargetExam] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [budgetMin, setBudgetMin] = useState<number>(3500);
  const [budgetMax, setBudgetMax] = useState<number>(5500);
  const [roomType, setRoomType] = useState<RoomType>('Shared Room');
  const [studyTime, setStudyTime] = useState<StudyHabit>('Night Owl (10 PM - 4 AM)');
  const [dietary, setDietary] = useState<DietHabit>('Strict Vegetarian');
  const [cleanliness, setCleanliness] = useState<'High / Very Neat' | 'Moderate / Casual'>('High / Very Neat');
  const [smokingDrinking, setSmokingDrinking] = useState<'Strict No' | 'No Smoking in Room'>('Strict No');
  const [userPhone, setUserPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [moveInDate, setMoveInDate] = useState('Immediate');
  const [bio, setBio] = useState('');
  const [status, setStatus] = useState<'active' | 'found'>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (existingProfile) {
      setUserName(existingProfile.userName || '');
      setGender(existingProfile.gender || 'male');
      setTargetExam(existingProfile.targetExam || '');
      setCity(existingProfile.city || '');
      setLocality(existingProfile.locality || '');
      setBudgetMin(existingProfile.budgetMin || 3500);
      setBudgetMax(existingProfile.budgetMax || 5500);
      setRoomType(existingProfile.roomType || 'Shared Room');
      setStudyTime(existingProfile.habits?.studyTime || 'Night Owl (10 PM - 4 AM)');
      setDietary(existingProfile.habits?.dietary || 'Strict Vegetarian');
      setCleanliness(existingProfile.habits?.cleanliness || 'High / Very Neat');
      setSmokingDrinking(existingProfile.habits?.smokingDrinking || 'Strict No');
      setUserPhone(existingProfile.userPhone || '');
      setWhatsappNumber(existingProfile.whatsappNumber || '');
      setMoveInDate(existingProfile.moveInDate || 'Immediate');
      setBio(existingProfile.bio || '');
      setStatus(existingProfile.status || 'active');
    } else {
      setUserName(userProfile?.name || currentUser?.displayName || '');
      setCity(userLocation?.city || 'Kota');
      setLocality(userLocation?.area || '');
      setUserPhone(userProfile?.phone || '');
      setWhatsappNumber(userProfile?.phone || '');
      setTargetExam('NEET 2025');
      setBio('Looking for a focused and peaceful roommate to share room rent & electricity. Serious study environment.');
      setStatus('active');
    }
  }, [existingProfile, currentUser, userProfile, userLocation]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in to list your roommate profile');
      return;
    }

    if (!userName.trim() || !city.trim() || !locality.trim() || !userPhone.trim() || !bio.trim()) {
      toast.error('Please fill in all required fields (Name, City, Locality, Phone, Bio)');
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await saveRoommateProfile({
        id: existingProfile?.id,
        userId: currentUser.uid,
        userName: userName.trim(),
        userEmail: currentUser.email || undefined,
        userPhone: userPhone.trim(),
        whatsappNumber: (whatsappNumber || userPhone).trim(),
        gender,
        city: city.trim(),
        locality: locality.trim(),
        budgetMin: Number(budgetMin) || 3000,
        budgetMax: Number(budgetMax) || 6000,
        roomType,
        targetExam: targetExam.trim() || 'Student',
        habits: {
          studyTime,
          dietary,
          cleanliness,
          smokingDrinking
        },
        bio: bio.trim(),
        moveInDate,
        status,
        photoURL: userProfile?.photoURL || undefined,
        isStudentVerified: !!userProfile?.isStudentVerified
      });

      toast.success(existingProfile ? 'Roommate profile updated!' : 'You are now listed on the Roommate Finder!');
      onSaved(saved);
      onClose();
    } catch (err: any) {
      console.error('Error saving roommate profile:', err);
      toast.error('Failed to save profile. Please check connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="w-full max-w-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E7EB] dark:border-[#232933]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
                {existingProfile ? 'Edit Roommate Profile' : 'List Yourself as a Roommate'}
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                Find verified students, share rent, and study peacefully.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className={labelClasses}>Your Name *</label>
              <input
                type="text"
                required
                value={userName}
                onChange={e => setUserName(e.target.value)}
                placeholder="e.g. Rohit Kumar (Allen NEET)"
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Gender *</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value as any)}
                className={inputClasses}
              >
                <option value="male">Male / Boys</option>
                <option value="female">Female / Girls</option>
                <option value="other">Any / Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Target Exam / Course *</label>
              <input
                type="text"
                required
                value={targetExam}
                onChange={e => setTargetExam(e.target.value)}
                placeholder="e.g. NEET UG 2025, JEE Adv, UPSC"
                className={inputClasses}
              />
            </div>
            <div>
              <label className={labelClasses}>Looking For *</label>
              <select
                value={roomType}
                onChange={e => setRoomType(e.target.value as any)}
                className={inputClasses}
              >
                <option value="Shared Room">Double / Shared Room Partner</option>
                <option value="Private Room">Private Room in Shared Flat</option>
                <option value="Looking for 1RK/1BHK Flatmate">1RK / 1BHK Flatmate</option>
                <option value="Any">Any Suitable Option</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>City *</label>
              <select value={city} onChange={e => setCity(e.target.value)} className={inputClasses}>
                {ALL_CITIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClasses}>Locality / Landmark *</label>
              <input
                type="text"
                required
                value={locality}
                onChange={e => setLocality(e.target.value)}
                placeholder="e.g. Landmark City, Talwandi, Boring Road"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClasses}>Min Budget (₹/mo)</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={budgetMin}
                onChange={e => setBudgetMin(Number(e.target.value))}
                className={`${inputClasses} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClasses}>Max Budget (₹/mo)</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={budgetMax}
                onChange={e => setBudgetMax(Number(e.target.value))}
                className={`${inputClasses} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClasses}>Move-In Timeline</label>
              <select
                value={moveInDate}
                onChange={e => setMoveInDate(e.target.value)}
                className={inputClasses}
              >
                <option value="Immediate">Immediate / Available Now</option>
                <option value="Within 10 Days">Within 10 Days</option>
                <option value="Next Month 1st">Next Month 1st</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 border border-[#E5E7EB] dark:border-[#232933] space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
              Study Habits & Living Style
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClasses}>Study Hours</label>
                <select
                  value={studyTime}
                  onChange={e => setStudyTime(e.target.value as any)}
                  className={inputClasses}
                >
                  <option value="Night Owl (10 PM - 4 AM)">Night Owl (Late Night Study)</option>
                  <option value="Early Bird (5 AM - 11 PM)">Early Bird (Morning Study)</option>
                  <option value="Flexible">Flexible / Moderate</option>
                </select>
              </div>
              <div>
                <label className={labelClasses}>Diet / Food</label>
                <select
                  value={dietary}
                  onChange={e => setDietary(e.target.value as any)}
                  className={inputClasses}
                >
                  <option value="Strict Vegetarian">Strict Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian Friendly</option>
                  <option value="No Preference">No Preference</option>
                </select>
              </div>
              <div>
                <label className={labelClasses}>Cleanliness</label>
                <select
                  value={cleanliness}
                  onChange={e => setCleanliness(e.target.value as any)}
                  className={inputClasses}
                >
                  <option value="High / Very Neat">High / Very Neat</option>
                  <option value="Moderate / Casual">Moderate / Casual</option>
                </select>
              </div>
              <div>
                <label className={labelClasses}>Smoking & Drinking</label>
                <select
                  value={smokingDrinking}
                  onChange={e => setSmokingDrinking(e.target.value as any)}
                  className={inputClasses}
                >
                  <option value="Strict No">Strict No (Prohibited)</option>
                  <option value="No Smoking in Room">No Smoking in Room</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClasses}>Calling Phone *</label>
              <input
                type="tel"
                required
                value={userPhone}
                onChange={e => setUserPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className={`${inputClasses} tabular-nums`}
              />
            </div>
            <div>
              <label className={labelClasses}>WhatsApp Number</label>
              <input
                type="tel"
                value={whatsappNumber}
                onChange={e => setWhatsappNumber(e.target.value)}
                placeholder="WhatsApp number for chat"
                className={`${inputClasses} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className={labelClasses}>About Your Room & Expectations *</label>
            <textarea
              required
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="e.g. Already rented a 2BHK flat near Allen Sangyan. Need 1 flatmate to split rent."
              className={`${inputClasses} resize-none`}
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D]/60 border border-[#E5E7EB] dark:border-[#232933]">
            <div>
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] block">
                Listing Visibility
              </span>
              <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                {status === 'active' ? 'Publicly visible in Roommate Finder' : 'Paused (Roommate Found)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatus(status === 'active' ? 'found' : 'active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                status === 'active'
                  ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] border-[#0F766E]/30 dark:border-[#2DD4BF]/30'
                  : 'bg-white dark:bg-[#151921] text-[#64748B] dark:text-[#9CA3AF] border-[#E5E7EB] dark:border-[#323B49]'
              }`}
            >
              {status === 'active' ? 'Active: Looking' : 'Roommate Found'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E5E7EB] dark:border-[#232933]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{existingProfile ? 'Update Profile' : 'Publish Listing'}</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
