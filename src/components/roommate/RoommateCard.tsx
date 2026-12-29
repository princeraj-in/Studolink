import React from 'react';
import { RoommateProfile } from '../../types';
import { WhatsappLogo, Phone } from '@phosphor-icons/react';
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
    <div className="py-5 border-b border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between h-full card-content-auto">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] flex items-center justify-center overflow-hidden shrink-0 ring-1 ring-[#E5E7EB] dark:ring-[#232933]">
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
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#0F172A] dark:text-[#F3F4F6] truncate">
                  {profile.userName}
                </h3>
                {profile.isStudentVerified && <VerifiedStudentBadge size="sm" variant="icon-only" />}
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
                {profile.targetExam} · {profile.gender === 'female' ? 'Girls' : profile.gender === 'male' ? 'Boys' : 'Any'} · {profile.city}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            <p className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              ₹{profile.budgetMin.toLocaleString()}–{profile.budgetMax.toLocaleString()}
            </p>
            <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">month</p>
          </div>
        </div>

        <p className="text-xs text-[#475569] dark:text-[#9CA3AF] truncate mb-2">
          {profile.locality} · {profile.roomType}
          {profile.moveInDate ? ` · Move-in ${profile.moveInDate}` : ''}
        </p>

        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-3">
          {profile.habits.studyTime} · {profile.habits.dietary} · {profile.habits.cleanliness.split('/')[0]}
          {profile.habits.smokingDrinking ? ` · ${profile.habits.smokingDrinking}` : ''}
        </p>

        <p className="text-[13px] text-[#475569] dark:text-[#9CA3AF] line-clamp-2 leading-relaxed mb-5">
          {profile.bio}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {isCurrentUser ? (
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">Your profile</span>
            <button
              type="button"
              onClick={onEdit}
              className="px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-semibold cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
            >
              Edit preferences
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onConnect(profile)}
              className="flex-1 py-2 px-4 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer"
            >
              Connect
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              aria-label="Chat on WhatsApp"
              className="h-9 w-9 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-emerald-600 dark:text-emerald-400 hover:border-emerald-600 dark:hover:border-emerald-400 flex items-center justify-center transition-colors cursor-pointer"
            >
              <WhatsappLogo size={16} weight="fill" />
            </button>
            <button
              type="button"
              onClick={handleCall}
              aria-label="Call student"
              className="h-9 w-9 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Phone size={15} weight="fill" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
