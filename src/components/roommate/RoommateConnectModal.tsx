import React, { useState, useEffect } from 'react';
import { RoommateProfile, RoommatePrivateContact } from '../../types';
import { motion } from 'motion/react';
import {
  X,
  WhatsappLogo,
  Phone,
  Bed,
  PaperPlaneTilt,
  CheckCircle,
  ShieldCheck,
  LockKey,
  CircleNotch,
  SignIn,
} from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { getRoommateContactDetails } from '../../lib/roommateService';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { formatWhatsAppUrl } from '../../lib/utils';

interface RoommateConnectModalProps {
  profile: RoommateProfile | null;
  onClose: () => void;
}

export function RoommateConnectModal({ profile, onClose }: RoommateConnectModalProps) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState(
    'Hi! I saw your roommate requirement on Studolink. I would like to discuss room sharing and visit the place.'
  );
  const [sentSuccess, setSentSuccess] = useState(false);
  const [contact, setContact] = useState<RoommatePrivateContact | null>(null);
  const [loadingContact, setLoadingContact] = useState(false);

  useEffect(() => {
    if (!profile || !currentUser) return;
    let isMounted = true;
    const loadContact = async () => {
      setLoadingContact(true);
      try {
        const data = await getRoommateContactDetails(profile.id, profile.userId);
        if (isMounted && data) {
          setContact(data);
        }
      } catch (err) {
        console.warn('Could not load protected roommate contact:', err);
      } finally {
        if (isMounted) setLoadingContact(false);
      }
    };
    loadContact();
    return () => {
      isMounted = false;
    };
  }, [profile, currentUser]);

  if (!profile) return null;

  const phone = contact?.userPhone || profile.userPhone || '';
  const whatsapp =
    contact?.whatsappNumber || contact?.userPhone || profile.whatsappNumber || profile.userPhone || '';

  const handleWhatsApp = () => {
    if (!currentUser) {
      toast.error('Please sign in to view contact details and chat with this roommate.');
      return;
    }
    if (!whatsapp) {
      toast.error('WhatsApp number is not provided by this student.');
      return;
    }
    const text = `Hi ${profile.userName}, I saw your Roommate listing for ${profile.locality}, ${profile.city} on Studolink. I am preparing for ${profile.targetExam} and would like to connect!\n\nMessage: ${message}`;
    const link = document.createElement('a');
    link.href = formatWhatsAppUrl(whatsapp, text);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCall = () => {
    if (!currentUser) {
      toast.error('Please sign in to view phone details.');
      return;
    }
    if (!phone) {
      toast.error('Phone number is not provided by this student.');
      return;
    }
    window.location.href = `tel:${phone}`;
  };

  const handleSendInApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in to send a connect request.');
      return;
    }
    setSentSuccess(true);
    toast.success(`Inquiry sent to ${profile.userName}!`);
    setTimeout(() => onClose(), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-md bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-3xl p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E7EB] dark:border-[#232933]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
              <Bed className="w-5 h-5" weight="duotone" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                Connect with {profile.userName}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                {profile.targetExam} · {profile.locality}, {profile.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" weight="bold" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="py-10 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-7 h-7" weight="fill" />
            </div>
            <h4 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1">
              Request sent
            </h4>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] max-w-xs mx-auto leading-relaxed">
              {profile.userName} has been notified. You can also connect directly on WhatsApp.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#232933] text-xs">
              <div>
                <span className="text-[#64748B] dark:text-[#9CA3AF] block text-[10px] uppercase tracking-wider font-semibold">
                  Budget
                </span>
                <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold tabular-nums mt-0.5 block">
                  ₹{profile.budgetMin.toLocaleString()}–{profile.budgetMax.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] dark:text-[#9CA3AF] block text-[10px] uppercase tracking-wider font-semibold">
                  Room Type
                </span>
                <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold truncate mt-0.5 block">
                  {profile.roomType}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] dark:text-[#9CA3AF] block text-[10px] uppercase tracking-wider font-semibold">
                  Move-in
                </span>
                <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold mt-0.5 block">
                  {profile.moveInDate || 'Flexible'}
                </span>
              </div>
            </div>

            {!currentUser ? (
              <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 flex items-center justify-center mx-auto text-[#0F766E] dark:text-[#2DD4BF]">
                  <LockKey className="w-5 h-5" weight="duotone" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                    Contact details protected
                  </h4>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1 max-w-xs mx-auto">
                    Phone numbers and WhatsApp are only visible to signed-in students.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer"
                >
                  <SignIn className="w-4 h-4" weight="bold" />
                  <span>Sign in to connect</span>
                </button>
              </div>
            ) : loadingContact ? (
              <div className="py-5 flex items-center justify-center gap-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
                <CircleNotch className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Loading verified contact…</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <WhatsappLogo className="w-4 h-4" weight="fill" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCall}
                    className="py-2.5 px-4 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Phone className="w-4 h-4" weight="fill" />
                    <span>Call</span>
                  </button>
                </div>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" weight="duotone" />
                  <span>Protected student contact records</span>
                </p>
              </div>
            )}

            <form
              onSubmit={handleSendInApp}
              className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#232933]"
            >
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#9CA3AF]">
                Intro message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#2A3240] text-[#0F172A] dark:text-[#F3F4F6] text-xs placeholder-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] resize-none"
                placeholder="Write a brief introduction…"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E2E8F0] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PaperPlaneTilt className="w-3.5 h-3.5" weight="fill" />
                <span>Send connect request</span>
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
