import { useState, useEffect, useMemo } from 'react';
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
import { BedDouble, Search, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 mb-20 md:mb-12">
      <SEOHead />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            Find a roommate
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            Connect with students preparing for similar exams with matching budget and study habits.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenListModal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>List myself</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search locality, exam, name..."
              className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
          >
            <option value="All">All cities</option>
            {ALL_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="flex rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D] p-1">
            {([
              { id: 'all', label: 'All' },
              { id: 'male', label: 'Boys' },
              { id: 'female', label: 'Girls' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGenderFilter(opt.id)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  genderFilter === opt.id
                    ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] font-semibold shadow-xs'
                    : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={examFilter}
            onChange={(e) => setExamFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] cursor-pointer"
          >
            <option value="All">All exams</option>
            <option value="NEET">NEET UG</option>
            <option value="JEE">JEE Main / Adv</option>
            <option value="UPSC">UPSC Civil Services</option>
            <option value="College">College / University</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F1F5F9] dark:border-[#232933]">
          <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] mr-1">Habits:</span>
          {[
            { label: 'Night Owl', active: studyTimeFilter === 'Night Owl', toggle: () => setStudyTimeFilter(studyTimeFilter === 'Night Owl' ? 'All' : 'Night Owl') },
            { label: 'Early Bird', active: studyTimeFilter === 'Early Bird', toggle: () => setStudyTimeFilter(studyTimeFilter === 'Early Bird' ? 'All' : 'Early Bird') },
            { label: 'Vegetarian', active: dietFilter === 'Vegetarian', toggle: () => setDietFilter(dietFilter === 'Vegetarian' ? 'All' : 'Vegetarian') },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.toggle}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                btn.active
                  ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116]'
                  : 'bg-[#F8F9FB] dark:bg-[#1C222D] border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF]'
              }`}
            >
              {btn.label}
            </button>
          ))}
          {(genderFilter !== 'all' || examFilter !== 'All' || studyTimeFilter !== 'All' || dietFilter !== 'All' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCity(userLocation?.city || 'All');
                setGenderFilter('all');
                setExamFilter('All');
                setStudyTimeFilter('All');
                setDietFilter('All');
                setSearchQuery('');
              }}
              className="ml-auto text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <RoommatesGridSkeleton count={6} />
      ) : filteredProfiles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProfiles.map((p) => (
            <RoommateCard
              key={p.id}
              profile={p}
              onConnect={(item) => setConnectingProfile(item)}
              isCurrentUser={currentUser ? p.userId === currentUser.uid : false}
              onEdit={() => {
                setEditingProfile(p);
                setIsListModalOpen(true);
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#323B49] bg-white dark:bg-[#151921] p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] text-[#64748B] dark:text-[#9CA3AF] flex items-center justify-center mx-auto mb-3">
            <BedDouble className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            No roommates found
          </h3>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1 mb-5">
            Be the first to share your room requirement in {selectedCity || 'this city'}.
          </p>
          <button
            type="button"
            onClick={handleOpenListModal}
            className="px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold cursor-pointer"
          >
            Post requirement
          </button>
        </div>
      )}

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
