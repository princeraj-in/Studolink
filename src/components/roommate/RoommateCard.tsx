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

  // Split "Aryan Gupta (UPSC Aspirant)" into clean display name & optional role tag
  const roleMatch = profile.userName.match(/^([^(]+?)\s*\(([^)]+)\)\s*$/);
  const displayName = roleMatch?.[1]?.trim() || profile.userName;
  const roleLabel = roleMatch?.[2]?.trim() || '';

  return (
    <div className="py-5 border-b border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between h-full card-content-auto">
      <div>
        <div className="flex items-start gap-3 mb-3">
          <div className="w-11 h-11 rounded-full bg-[#F3F2EE] dark:bg-[#1C222D] flex items-center justify-center overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-[#232933]">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={displayName}
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="font-display font-bold text-[#0F766E] dark:text-[#2DD4BF] text-base">
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#111827] dark:text-[#F3F4F6] leading-snug">
                {displayName}
              </h3>
              {profile.isStudentVerified && <VerifiedStudentBadge size="sm" variant="icon-only" />}
              {roleLabel && (
                <span className="text-[11px] font-medium text-[#4B5563] dark:text-[#9CA3AF]">
                  · {roleLabel}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 leading-snug">
              {profile.targetExam}
            </p>
            <p className="font-display text-[13px] font-bold text-[#111827] dark:text-[#F3F4F6] mt-1 tabular-nums">
              ₹{profile.budgetMin.toLocaleString('en-IN')}–₹{profile.budgetMax.toLocaleString('en-IN')}/mo
            </p>
          </div>
        </div>

        {/* Full city & gender metadata on its own unwrapped line so names never clip */}
        <p className="text-xs text-[#4B5563] dark:text-[#B4BCC8] mb-2 leading-relaxed">
          <span className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
            {profile.gender === 'female' ? 'Girls' : profile.gender === 'male' ? 'Boys' : 'Any'} · {profile.city}
          </span>
          <span className="mx-1.5 text-[#CBD5E1] dark:text-[#3B4556]">·</span>
          <span>{profile.locality}</span>
        </p>

        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
          {profile.roomType}
          {profile.moveInDate ? ` · Move-in: ${profile.moveInDate}` : ''}
        </p>

        {/* Explicit labeled preferences */}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] bg-[#FAF9F6] dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-xl p-3 mb-3.5">
          <div className="min-w-0">
            <dt className="text-[#6B7280] dark:text-[#8B95A5]">Schedule</dt>
            <dd className="font-medium text-[#111827] dark:text-[#F3F4F6] truncate">{profile.habits.studyTime.split('(')[0]?.trim()}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#6B7280] dark:text-[#8B95A5]">Diet</dt>
            <dd className="font-medium text-[#111827] dark:text-[#F3F4F6] truncate">{profile.habits.dietary}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#6B7280] dark:text-[#8B95A5]">Cleanliness</dt>
            <dd className="font-medium text-[#111827] dark:text-[#F3F4F6] truncate">{profile.habits.cleanliness.split('/')[0]?.trim()}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[#6B7280] dark:text-[#8B95A5]">Smoking</dt>
            <dd className="font-medium text-[#111827] dark:text-[#F3F4F6] truncate">{profile.habits.smokingDrinking || 'Not specified'}</dd>
          </div>
        </dl>

        <p className="text-[13px] text-[#4B5563] dark:text-[#B4BCC8] leading-relaxed mb-4">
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
              className="px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#111827] dark:text-[#F3F4F6] text-xs font-semibold cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
            >
              Edit preferences
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onConnect(profile)}
              className="flex-1 py-2 px-4 rounded-full bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:!text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer"
            >
              Connect
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              aria-label="Chat on WhatsApp"
              className="h-8 w-8 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-emerald-600 dark:text-emerald-400 hover:border-emerald-600 dark:hover:border-emerald-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <WhatsappLogo size={15} weight="fill" />
            </button>
            <button
              type="button"
              onClick={handleCall}
              aria-label="Call student"
              className="h-8 w-8 rounded-full bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:!text-[#0E1116] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Phone size={14} weight="fill" className="text-current" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
