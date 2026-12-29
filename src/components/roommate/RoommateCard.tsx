import React from 'react';
import { RoommateProfile } from '../../types';
import { MapPin, MessageCircle, Phone, BedDouble } from 'lucide-react';
import { VerifiedStudentBadge } from '../common/TrustBadge';
import { formatWhatsAppUrl } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';

export interface RoommateCardProps {
  profile: RoommateProfile;
  onConnect: (profile: RoommateProfile) => void;
  isCurrentUser?: boolean;
  onEdit?: () => void;
}

export const RoommateCard: React.FC<RoommateCardProps> = ({
  profile,
  onConnect,
  isCurrentUser,
  onEdit,
}) => {
  const { currentUser } = useAuth();

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      toast.info('Please sign in to contact this student.');
      onConnect(profile);
      return;
    }
    const phone = profile.whatsappNumber || profile.userPhone;
    if (!phone) {
      onConnect(profile);
      return;
    }
    const text = `Hi ${profile.userName}, I saw your Roommate profile on Studolink for ${profile.locality}, ${profile.city}. I am preparing for ${profile.targetExam} and looking for a flatmate in budget ₹${profile.budgetMin}-${profile.budgetMax}. Let's connect!`;
    window.open(formatWhatsAppUrl(phone, text), '_blank');
  };

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      toast.info('Please sign in to call this student.');
      onConnect(profile);
      return;
    }
    if (!profile.userPhone) {
      onConnect(profile);
      return;
    }
    window.location.href = `tel:${profile.userPhone}`;
  };

  return (
    <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between transition-colors hover:border-[#CBD5E1] dark:hover:border-[#323B49] card-content-auto">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-center overflow-hidden shrink-0">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.userName}
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="font-display font-bold text-[#0F766E] dark:text-[#2DD4BF] text-base">
                  {profile.userName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {profile.userName}
                </h3>
                {profile.isStudentVerified && <VerifiedStudentBadge size="sm" />}
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
                {profile.targetExam} · {profile.gender === 'female' ? 'Girls' : profile.gender === 'male' ? 'Boys' : 'Any'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            <p className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              ₹{profile.budgetMin.toLocaleString()}–{profile.budgetMax.toLocaleString()}
            </p>
            <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">per month</p>
          </div>
        </div>

        {/* Clean unboxed details */}
        <div className="space-y-1.5 text-xs text-[#475569] dark:text-[#9CA3AF] mb-3">
          <p className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
            <span className="truncate">{profile.locality}, {profile.city}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <BedDouble className="w-3.5 h-3.5 text-[#64748B] dark:text-[#9CA3AF] shrink-0" />
            <span>
              {profile.roomType}
              {profile.moveInDate ? ` · Move-in ${profile.moveInDate}` : ''}
            </span>
          </p>
        </div>

        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-3">
          {profile.habits.studyTime} · {profile.habits.dietary} · {profile.habits.cleanliness.split('/')[0]}
          {profile.habits.smokingDrinking ? ` · ${profile.habits.smokingDrinking}` : ''}
        </p>

        <p className="text-sm text-[#475569] dark:text-[#9CA3AF] line-clamp-3 leading-relaxed mb-5">
          {profile.bio}
        </p>
      </div>

      <div className="pt-3.5 border-t border-[#F1F5F9] dark:border-[#232933] flex items-center gap-2">
        {isCurrentUser ? (
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">Your profile</span>
            <button
              type="button"
              onClick={onEdit}
              className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-semibold cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
            >
              Edit preferences
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onConnect(profile)}
              className="flex-1 py-2 px-3 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer"
            >
              Connect
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              aria-label="Chat on WhatsApp"
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-emerald-700 dark:text-emerald-400 hover:border-emerald-600 dark:hover:border-emerald-400 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCall}
              aria-label="Call student"
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
            >
              <Phone className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
