import { useState, useEffect } from 'react';
import { RoommateProfile } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { getUserRoommateProfile, toggleRoommateStatus, deleteRoommateProfile } from '../../lib/roommateService';
import { RoommateCard } from '../roommate/RoommateCard';
import { RoommateModal } from '../roommate/RoommateModal';
import { Link } from 'react-router-dom';
import {
  Bed,
  Plus,
  ArrowRight,
  Trash,
  PencilSimple,
} from '@phosphor-icons/react';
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
            Roommate listing
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
            Find compatible study partners, split rent, and manage visibility.
          </p>
        </div>

        <Link
          to="/roommates"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline shrink-0"
        >
          <span>Browse flatmates</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-[#64748B] dark:text-[#9CA3AF]">
          Loading roommate profile...
        </div>
      ) : profile ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-[#E5E7EB] dark:border-[#232933]">
            <div>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                {profile.status === 'active' ? 'Publicly visible to students' : 'Paused (Roommate found)'}
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                {profile.targetExam} · ₹{profile.budgetMin.toLocaleString()}–{profile.budgetMax.toLocaleString()}/mo · {profile.locality}, {profile.city}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleStatus}
                className="px-4 py-2 rounded-full text-xs font-semibold border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
              >
                {profile.status === 'active' ? 'Pause listing' : 'Make active'}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="h-9 w-9 rounded-full inline-flex items-center justify-center border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
                title="Edit preferences"
              >
                <PencilSimple size={16} weight="duotone" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="h-9 w-9 rounded-full inline-flex items-center justify-center border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 transition-colors cursor-pointer"
                title="Delete listing"
              >
                <Trash size={16} weight="duotone" />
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
        <div className="py-14 text-center space-y-3 border-t border-[#E5E7EB] dark:border-[#232933]">
          <Bed size={34} weight="duotone" className="mx-auto text-[#0F766E] dark:text-[#2DD4BF]" />
          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
            Looking for a flatmate?
          </h3>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] max-w-md mx-auto">
            Share your exam focus, budget, locality, and study habits so verified students can connect directly. Free to post.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
          >
            <Plus size={15} weight="bold" />
            <span>List myself as roommate</span>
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
