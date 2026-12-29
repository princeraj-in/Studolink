import React, { useState } from 'react';
import {
  SealCheck,
  ShieldCheck,
  GraduationCap,
  Buildings,
  X,
  WarningCircle,
} from '@phosphor-icons/react';
import { useLanguage } from '../../contexts/LanguageContext';

interface BadgeProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'pill' | 'compact' | 'icon-only';
  className?: string;
  showModalOnClick?: boolean;
}

export const VerifiedStudentBadge: React.FC<BadgeProps> = ({
  size = 'md',
  variant = 'pill',
  className = '',
  showModalOnClick = true,
}) => {
  const { language } = useLanguage();
  const [showModal, setShowModal] = useState(false);

  const textLabel = language === 'hi' ? 'सत्यापित छात्र' : 'Verified Student';
  const sizeClasses = { sm: 'text-[11px] gap-1', md: 'text-xs gap-1.5', lg: 'text-sm gap-1.5' }[size];
  const iconSize = { sm: 13, md: 15, lg: 17 }[size];

  return (
    <>
      <span
        onClick={(e) => {
          if (showModalOnClick) {
            e.stopPropagation();
            e.preventDefault();
            setShowModal(true);
          }
        }}
        title="Verified Student"
        className={`inline-flex items-center font-semibold text-[#0F766E] dark:text-[#2DD4BF] shrink-0 ${
          showModalOnClick ? 'cursor-pointer hover:underline' : ''
        } ${sizeClasses} ${className}`}
      >
        <SealCheck size={iconSize} weight="fill" />
        {variant !== 'icon-only' && <span>{textLabel}</span>}
      </span>
      {showModal && <StudentTrustModal onClose={() => setShowModal(false)} />}
    </>
  );
};

export const VerifiedPGBadge: React.FC<BadgeProps> = ({
  size = 'md',
  variant = 'pill',
  className = '',
  showModalOnClick = true,
}) => {
  const { language } = useLanguage();
  const [showModal, setShowModal] = useState(false);

  const textLabel = language === 'hi' ? 'सत्यापित पीजी' : 'Verified PG';
  const sizeClasses = { sm: 'text-[11px] gap-1', md: 'text-xs gap-1.5', lg: 'text-sm gap-1.5' }[size];
  const iconSize = { sm: 13, md: 15, lg: 17 }[size];

  return (
    <>
      <span
        onClick={(e) => {
          if (showModalOnClick) {
            e.stopPropagation();
            e.preventDefault();
            setShowModal(true);
          }
        }}
        title="Verified PG & Hostel"
        className={`inline-flex items-center font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 ${
          showModalOnClick ? 'cursor-pointer hover:underline' : ''
        } ${sizeClasses} ${className}`}
      >
        <ShieldCheck size={iconSize} weight="fill" />
        {variant !== 'icon-only' && <span>{textLabel}</span>}
      </span>
      {showModal && <PGTrustModal onClose={() => setShowModal(false)} />}
    </>
  );
};

export const StudentTrustModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { language } = useLanguage();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-7 text-[#0F172A] dark:text-[#F3F4F6] shadow-floating space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 h-8 w-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
          aria-label="Close"
        >
          <X size={16} weight="bold" />
        </button>

        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
            <GraduationCap size={22} weight="duotone" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold">
              {language === 'hi' ? 'सत्यापित छात्र (Verified Student)' : 'Verified Student'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Studolink Community Trust</p>
          </div>
        </div>

        <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed border-y border-[#F1F5F9] dark:border-[#232933] py-4">
          <li>
            {language === 'hi'
              ? 'छात्र ने कोचिंग या कॉलेज का मान्य आईडी कार्ड सत्यापित करवाया है।'
              : 'Coaching enrollment or college ID card verified.'}
          </li>
          <li>
            {language === 'hi'
              ? 'रूममेट और मार्केटप्लेस लेनदेन के लिए अधिक विश्वसनीय प्रोफ़ाइल।'
              : 'Trusted profile for roommate matching and marketplace trades.'}
          </li>
          <li>
            {language === 'hi'
              ? 'आप भी अपनी प्रोफ़ाइल से इस बैज के लिए आवेदन कर सकते हैं।'
              : 'Apply for verification directly from your Profile pass.'}
          </li>
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export const PGTrustModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { language } = useLanguage();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-7 text-[#0F172A] dark:text-[#F3F4F6] shadow-floating space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 h-8 w-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
          aria-label="Close"
        >
          <X size={16} weight="bold" />
        </button>

        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-full bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Buildings size={22} weight="duotone" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold">
              {language === 'hi' ? 'सत्यापित पीजी (Verified PG)' : 'Verified PG & Hostel'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Studolink Inspection Standard</p>
          </div>
        </div>

        <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CA3AF] border-y border-[#F1F5F9] dark:border-[#232933] py-4">
          <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Zero Brokerage:</strong> Direct owner contact with no commission.</li>
          <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Physical Check:</strong> Ventilation, water supply and safety checked.</li>
          <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Transparent Rates:</strong> Sub-meter electricity rate clearly listed.</li>
          <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Owner Record:</strong> Basic identity &amp; ownership proof verified.</li>
        </ul>

        <div className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-start gap-2">
          <WarningCircle size={16} weight="duotone" className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>Always inspect the room in person before paying any advance deposit.</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors cursor-pointer"
        >
          Understood
        </button>
      </div>
    </div>
  );
};
