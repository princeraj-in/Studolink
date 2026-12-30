import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { RoommateProfile } from '../types';
import { getRoommateProfiles } from '../lib/roommateService';
import { RoommateCard } from '../components/roommate/RoommateCard';
import { RoommateModal } from '../components/roommate/RoommateModal';
import { RoommateConnectModal } from '../components/roommate/RoommateConnectModal';
import { RoommatesGridSkeleton } from '../components/common/SkeletonLoaders';
import { useLocationContext } from '../contexts/LocationContext';
import { useAuth } from '../contexts/AuthContext';
import { ALL_CITIES } from '../lib/constants';
import { SEOHead } from '../components/common/SEOHead';
import { Bed, MagnifyingGlass, Plus, X, CaretDown } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../components/ui/MotionPrimitives';

export default function RoommatesPage() {
  const { userLocation } = useLocationContext();
  const { currentUser } = useAuth();

  const [profiles, setProfiles] = useState<RoommateProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [examFilter, setExamFilter] = useState<string>('All');
  const [studyTimeFilter, setStudyTimeFilter] = useState<string>('All');
  const [dietFilter, setDietFilter] = useState<string>('All');

  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<RoommateProfile | null>(null);
  const [connectingProfile, setConnectingProfile] = useState<RoommateProfile | null>(null);

  useEffect(() => {
    if (userLocation?.city && !selectedCity) setSelectedCity(userLocation.city);
  }, [userLocation?.city]);

  useEffect(() => {
    const fetchRoommates = async () => {
      setLoading(true);
      try {
        const data = await getRoommateProfiles();
        setProfiles(data);
      } catch (err) {
        console.warn('Error loading roommates:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoommates();
  }, []);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (selectedCity && selectedCity !== 'All' && selectedCity.trim() !== '') {
        const pCity = p.city?.toLowerCase().trim() || '';
        const target = selectedCity.toLowerCase().trim();
        if (!pCity.includes(target) && !target.includes(pCity)) return false;
      }
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      if (examFilter !== 'All' && !p.targetExam.toLowerCase().includes(examFilter.toLowerCase())) return false;
      if (studyTimeFilter !== 'All' && !p.habits.studyTime.toLowerCase().includes(studyTimeFilter.toLowerCase())) return false;
      if (dietFilter !== 'All' && !p.habits.dietary.toLowerCase().includes(dietFilter.toLowerCase())) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        if (
          !p.userName.toLowerCase().includes(q) &&
          !p.locality.toLowerCase().includes(q) &&
          !p.targetExam.toLowerCase().includes(q) &&
          !p.bio.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [profiles, selectedCity, genderFilter, examFilter, studyTimeFilter, dietFilter, searchQuery]);

  const handleOpenListModal = () => {
    if (!currentUser) {
      toast.error('Please sign in first to post your roommate requirement');
      return;
    }
    const myProfile = profiles.find((p) => p.userId === currentUser.uid);
    setEditingProfile(myProfile || null);
    setIsListModalOpen(true);
  };

  const handleSaved = (saved: RoommateProfile) => {
    setProfiles((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id || p.userId === saved.userId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const examOptions = ['All', 'NEET', 'JEE', 'UPSC', 'College'];

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1116] pb-24 md:pb-16">
      <SEOHead />

      {/* Editorial Top Bar */}
      <div className="bg-white dark:bg-[#11151C] border-b border-[#E5E7EB] dark:border-[#232933]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-6"
          >
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
                Find a roommate
              </h1>
              <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                Match with fellow students by exam focus, study schedule &amp; monthly budget.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56">
                <MagnifyingGlass size={16} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Area, exam, name..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-sm text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  aria-label="Filter by city"
                  className="appearance-none pl-3.5 pr-8 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#FAF9F6] dark:bg-[#151921] text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
                >
                  <option value="All" className="bg-white dark:bg-[#151921]">All cities</option>
                  {ALL_CITIES.map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-[#151921]">{c}</option>
                  ))}
                </select>
                <CaretDown size={12} weight="bold" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              </div>

              <button
                type="button"
                onClick={handleOpenListModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={15} weight="bold" />
                <span>List myself</span>
              </button>
            </div>
          </motion.div>

          {/* Animated Underline Exam Tabs + Segmented Gender Control */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {examOptions.map((exam) => {
                const active = examFilter === exam;
                return (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => setExamFilter(exam)}
                    className={`relative px-3.5 py-3 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] font-medium'
                    }`}
                  >
                    {exam === 'All' ? 'All exams' : exam}
                    {active && (
                      <motion.span
                        layoutId="roommate-exam-underline"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pb-2">
              <div className="inline-flex rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] p-1">
                {([
                  { id: 'all', label: 'All' },
                  { id: 'male', label: 'Boys' },
                  { id: 'female', label: 'Girls' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGenderFilter(opt.id)}
                    className={`relative px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      genderFilter === opt.id
                        ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                        : 'text-[#64748B] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {genderFilter === opt.id && (
                      <motion.span
                        layoutId="roommate-gender-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#151921] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Night Owl', active: studyTimeFilter === 'Night Owl', toggle: () => setStudyTimeFilter(studyTimeFilter === 'Night Owl' ? 'All' : 'Night Owl') },
              { label: 'Early Bird', active: studyTimeFilter === 'Early Bird', toggle: () => setStudyTimeFilter(studyTimeFilter === 'Early Bird' ? 'All' : 'Early Bird') },
              { label: 'Vegetarian', active: dietFilter === 'Vegetarian', toggle: () => setDietFilter(dietFilter === 'Vegetarian' ? 'All' : 'Vegetarian') },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.toggle}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  btn.active
                    ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116]'
                    : 'bg-white dark:bg-[#151921] border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF] hover:border-[#CBD5E1] dark:hover:border-[#323B49]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {loading ? (
            <span
              className="inline-block h-5 w-20 rounded-full bg-[#ECEBE6] dark:bg-[#1C222D] animate-pulse"
              aria-label="Loading students"
            />
          ) : (
            <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
              <strong className="font-semibold text-[#111827] dark:text-[#F3F4F6]">{filteredProfiles.length}</strong> students
            </span>
          )}
        </div>

        {loading ? (
          <RoommatesGridSkeleton count={6} />
        ) : filteredProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
            {filteredProfiles.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.04, 0.24), ease: EASE_OUT_EXPO }}
              >
                <RoommateCard
                  profile={p}
                  onConnect={(item) => setConnectingProfile(item)}
                  isCurrentUser={currentUser ? p.userId === currentUser.uid : false}
                  onEdit={() => {
                    setEditingProfile(p);
                    setIsListModalOpen(true);
                  }}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center max-w-lg mx-auto">
            <Bed size={36} weight="duotone" className="text-[#94A3B8] dark:text-[#6B7280] mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              No roommates found
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 mb-6">
              Be the first to share your room requirement in {selectedCity || 'this city'}.
            </p>
            <button
              type="button"
              onClick={handleOpenListModal}
              className="px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold cursor-pointer"
            >
              Post requirement
            </button>
          </div>
        )}
      </div>

      <RoommateModal
        isOpen={isListModalOpen}
        onClose={() => {
          setIsListModalOpen(false);
          setEditingProfile(null);
        }}
        existingProfile={editingProfile}
        onSaved={handleSaved}
      />
      <RoommateConnectModal profile={connectingProfile} onClose={() => setConnectingProfile(null)} />
    </div>
  );
}
