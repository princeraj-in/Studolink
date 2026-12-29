import React, { useState, useEffect } from 'react';
import { RoommateProfile } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { getUserRoommateProfile, toggleRoommateStatus, deleteRoommateProfile } from '../../lib/roommateService';
import { RoommateCard } from '../roommate/RoommateCard';
import { RoommateModal } from '../roommate/RoommateModal';
import { Link } from 'react-router-dom';
import {
  BedDouble, PlusCircle, ArrowRight, Users, Trash2, Edit3
} from 'lucide-react';
import { toast } from 'sonner';

export function ProfileRoommateSection() {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState<RoommateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      try {
        const p = await getUserRoommateProfile(currentUser.uid);
        setProfile(p);
      } catch (e) {
        console.warn('Could not load user roommate profile:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser]);

  const handleToggleStatus = async () => {
    if (!profile || !currentUser) return;
    const newStatus = profile.status === 'active' ? 'found' : 'active';
    try {
      await toggleRoommateStatus(profile.id, currentUser.uid, newStatus);
      setProfile({ ...profile, status: newStatus });
      toast.success(newStatus === 'active' ? 'Roommate card is now publicly visible!' : 'Roommate card paused (marked as found).');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!profile || !currentUser) return;
    if (confirm('Are you sure you want to remove your roommate listing?')) {
      try {
        await deleteRoommateProfile(profile.id, currentUser.uid);
        setProfile(null);
        toast.success('Roommate listing removed.');
      } catch {
        toast.error('Failed to delete profile');
      }
    }
  };

  return (
    <div className="space-y-4 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
            <BedDouble className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F3F4F6]">
              Flatmate & Roommate Finder
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
              Find serious study partners, share rent, and manage your listing.
            </p>
          </div>
        </div>

        <Link
          to="/roommates"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] border border-[#E5E7EB] dark:border-[#232933] transition-colors shrink-0"
        >
          <Users className="w-3.5 h-3.5" />
          <span>Browse Flatmates</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {loading ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] text-center text-xs text-[#64748B] dark:text-[#9CA3AF]">
          Loading roommate profile...
        </div>
      ) : profile ? (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] block">
                {profile.status === 'active' ? 'Actively looking for roommate' : 'Paused (Roommate found)'}
              </span>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                {profile.targetExam} · ₹{profile.budgetMin.toLocaleString()}–{profile.budgetMax.toLocaleString()}/mo · {profile.locality}, {profile.city}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleStatus}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-[#E5E7EB] dark:border-[#323B49] bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] cursor-pointer"
              >
                {profile.status === 'active' ? 'Pause Listing' : 'Make Active'}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="p-2 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F766E] dark:text-[#2DD4BF] border border-[#E5E7EB] dark:border-[#323B49] transition-colors cursor-pointer"
                title="Edit Preferences"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="p-2 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 transition-colors cursor-pointer"
                title="Delete Listing"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-w-md">
            <RoommateCard
              profile={profile}
              onConnect={() => {}}
              isCurrentUser={true}
              onEdit={() => setIsModalOpen(true)}
            />
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                  Looking for a Roommate or Flatmate?
                </h3>
                <span className="text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Free
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed max-w-xl">
                List your exam prep, budget, locality, and study habits so verified students can connect directly.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Myself as Roommate</span>
          </button>
        </div>
      )}

      <RoommateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        existingProfile={profile}
        onSaved={newP => setProfile(newP)}
      />
    </div>
  );
}
