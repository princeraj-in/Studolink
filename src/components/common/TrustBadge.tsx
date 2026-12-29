import React, { useState } from 'react';
import { ShieldCheck, GraduationCap, Building2, CheckCircle2, X, AlertTriangle } from 'lucide-react';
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
  const iconSizes = { sm: 'w-3 h-3', md: 'w-3.5 h-3.5', lg: 'w-4 h-4' }[size];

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
        className={`inline-flex items-center font-medium text-[#0F766E] dark:text-[#2DD4BF] ${
          showModalOnClick ? 'cursor-pointer hover:underline' : ''
        } ${sizeClasses} ${className}`}
      >
        <CheckCircle2 className={iconSizes} />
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
  const iconSizes = { sm: 'w-3 h-3', md: 'w-3.5 h-3.5', lg: 'w-4 h-4' }[size];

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
        className={`inline-flex items-center font-medium text-emerald-700 dark:text-emerald-400 ${
          showModalOnClick ? 'cursor-pointer hover:underline' : ''
        } ${sizeClasses} ${className}`}
      >
        <ShieldCheck className={iconSizes} />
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 text-[#0F172A] dark:text-[#F3F4F6] shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF]">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold">
              {language === 'hi' ? 'सत्यापित छात्र (Verified Student)' : 'Verified Student'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Studolink Community Trust</p>
          </div>
        </div>

        <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed border-y border-[#E5E7EB] dark:border-[#232933] py-4">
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
              : 'Apply for verification directly from your Profile settings.'}
          </li>
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors cursor-pointer"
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] p-6 text-[#0F172A] dark:text-[#F3F4F6] shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:bg-[#1C222D] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold">
              {language === 'hi' ? 'सत्यापित पीजी (Verified PG)' : 'Verified PG & Hostel'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Studolink Inspection Standard</p>
          </div>
        </div>

        <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CA3AF] border-y border-[#E5E7EB] dark:border-[#232933] py-4">
          <li><strong>Zero Brokerage:</strong> Direct owner contact with no commission.</li>
          <li><strong>Physical Check:</strong> Ventilation, water supply and safety checked.</li>
          <li><strong>Transparent Rates:</strong> Sub-meter electricity rate clearly listed.</li>
          <li><strong>Owner Record:</strong> Basic identity &amp; ownership proof verified.</li>
        </ul>

        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>Always inspect the room in person before paying any advance deposit.</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors cursor-pointer"
        >
          Understood
        </button>
      </div>
    </div>
  );
};
