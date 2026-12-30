import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Scales,
  Warning,
  LockKey,
  EnvelopeSimple,
  CheckCircle,
  Buildings,
  Storefront,
  PhoneCall,
  ShieldWarning,
  Clock,
  MapPin,
} from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { LEGAL_TRANSLATIONS } from '../lib/translations/legalTranslations';
import { SEOHead } from '../components/common/SEOHead';

export type LegalTab = 'privacy' | 'terms' | 'safety' | 'listing-policy' | 'grievance';

interface LegalProps {
  defaultTab?: LegalTab;
}

export default function Legal({ defaultTab = 'privacy' }: LegalProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<LegalTab>(defaultTab);
  const { language } = useLanguage();
  const loc = LEGAL_TRANSLATIONS[language] || LEGAL_TRANSLATIONS.hinglish;

  const searchParams = new URLSearchParams(location.search);
  const isFromAdmin =
    searchParams.get('from') === 'admin' ||
    (isAdmin && localStorage.getItem('admin_view_mode') !== 'student');
  const returnUrl = isFromAdmin ? '/admin' : '/';

  useEffect(() => {
    if (location.pathname === '/privacy') setActiveTab('privacy');
    else if (location.pathname === '/terms') setActiveTab('terms');
    else if (location.pathname === '/safety') setActiveTab('safety');
    else {
      const params = new URLSearchParams(location.search);
      const tabParam = params.get('tab') as LegalTab;
      if (tabParam && ['privacy', 'terms', 'safety', 'listing-policy', 'grievance'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, location.search]);

  const navItems: Array<{
    id: LegalTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'safety', label: loc.tabs.safety, icon: ShieldWarning },
    { id: 'privacy', label: loc.tabs.privacy, icon: LockKey },
    { id: 'terms', label: loc.tabs.terms, icon: Scales },
    { id: 'listing-policy', label: loc.tabs.listingPolicy, icon: Buildings },
    { id: 'grievance', label: loc.tabs.grievance, icon: EnvelopeSimple },
  ];

  const getHeaderInfo = () => {
    switch (activeTab) {
      case 'safety':
        return { title: loc.safety.title, subtitle: loc.safety.subtitle, badge: 'Safety First', icon: ShieldWarning };
      case 'terms':
        return { title: loc.terms.title, subtitle: loc.terms.subtitle, badge: 'User Terms', icon: Scales };
      case 'listing-policy':
        return { title: loc.listingPolicy.title, subtitle: loc.listingPolicy.subtitle, badge: 'Verification', icon: Buildings };
      case 'grievance':
        return { title: loc.grievance.title, subtitle: loc.grievance.subtitle, badge: 'Grievance Cell', icon: EnvelopeSimple };
      case 'privacy':
      default:
        return { title: loc.privacy.title, subtitle: loc.privacy.subtitle, badge: 'DPDP 2023', icon: LockKey };
    }
  };

  const headerMeta = getHeaderInfo();

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F3F4F6] pt-2 pb-24 px-4 sm:px-6 lg:px-8">
      <SEOHead
        customTitle={`${headerMeta.title} | Studolink`}
        customDescription={headerMeta.subtitle}
      />
      <PersonalPageHeader
        title={headerMeta.title}
        subtitle={headerMeta.subtitle}
        badge={headerMeta.badge}
        icon={headerMeta.icon}
        backLabel={isFromAdmin ? 'Admin Console' : 'Back'}
        exitUrl={returnUrl}
        onClose={() => {
          if (isFromAdmin) {
            navigate('/admin');
          } else if (window.history.length > 1) {
            navigate(-1);
          } else {
            navigate('/');
          }
        }}
      />

      <div className="max-w-5xl mx-auto space-y-8 mt-6">
        <LanguageSelector variant="banner" />

        {/* Editorial Hero */}
        <div className="max-w-3xl space-y-3 pt-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-[0.12em]">
            <ShieldCheck className="w-4 h-4" weight="fill" />
            <span>{loc.badge}</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] leading-tight">
            {loc.title}
          </h1>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
            {loc.heroIntro}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              {loc.lastUpdated}
            </span>
            <span className="text-[#CBD5E1] dark:text-[#334155]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              {loc.jurisdiction}
            </span>
            <span className="text-[#CBD5E1] dark:text-[#334155]">·</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle className="w-3.5 h-3.5" weight="fill" />
              {loc.zeroBrokerageBadge}
            </span>
          </div>
        </div>

        {/* Animated Underline Tab Bar */}
        <div className="border-b border-[#E5E7EB] dark:border-[#232933] flex items-center gap-6 overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative pb-3.5 flex items-center gap-2 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'font-semibold text-[#0F172A] dark:text-[#F3F4F6]'
                    : 'font-medium text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="legal-tab-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Document Content */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933]">
          {/* 1. SAFETY */}
          {activeTab === 'safety' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
            >
              <div className="border-b border-[#E5E7EB] dark:border-[#232933] pb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
                  <ShieldWarning className="w-6 h-6 text-amber-600 dark:text-amber-400" weight="duotone" />
                  {loc.safety.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{loc.safety.subtitle}</p>
              </div>

              <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 flex items-start gap-3">
                <Warning className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" weight="fill" />
                <div>
                  <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">{loc.safety.alertTitle}</h4>
                  <p className="text-xs text-rose-800 dark:text-rose-200/90 mt-1 leading-relaxed">
                    {loc.safety.alertDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.safety.goldenRulesTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 border-t border-[#E5E7EB] dark:border-[#232933]">
                  {loc.safety.rules.map((rule, idx) => (
                    <div key={idx} className="py-4 border-b border-[#E5E7EB] dark:border-[#232933] space-y-1">
                      <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-wider block">
                        {rule.title}
                      </span>
                      <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">{rule.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.safety.antiFraudTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {loc.safety.antiFraudPoints.map((pt, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs leading-relaxed">
                      {pt}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E5E7EB] dark:border-[#232933] space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <PhoneCall className="w-5 h-5" weight="duotone" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      {loc.safety.helplineTitle}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{loc.safety.helplineSubtitle}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { title: 'National Tele-MANAS', num: '14416', tag: 'Toll-Free 24x7', desc: loc.safety.teleManasDesc },
                    { title: 'National Emergency', num: '112', tag: 'Police · Ambulance · Fire', desc: loc.safety.emergencyDesc },
                    { title: 'Women Helpline', num: '1090 / 181', tag: 'Safety & Support', desc: loc.safety.womenHelplineDesc },
                  ].map((h) => (
                    <div key={h.title} className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-center">
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{h.title}</p>
                      <p className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-1 tabular-nums">
                        {h.num}
                      </p>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                        {h.tag}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-1.5">{h.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" weight="fill" />
                  {loc.safety.checklistTitle}
                </h3>
                <ul className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-t border-[#E5E7EB] dark:border-[#232933] text-xs">
                  {loc.safety.checklistItems.map((item, idx) => (
                    <li key={idx} className="py-3 flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF] mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* 2. PRIVACY */}
          {activeTab === 'privacy' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-7 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
            >
              <div className="border-b border-[#E5E7EB] dark:border-[#232933] pb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
                  <LockKey className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  {loc.privacy.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{loc.privacy.subtitle}</p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  1. {loc.privacy.introTitle}
                </h3>
                <p>{loc.privacy.introText}</p>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  2. {loc.privacy.dataCollectTitle}
                </h3>
                <p className="text-xs">{loc.privacy.dataCollectIntro}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                      {loc.privacy.studentDataTitle}
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {loc.privacy.studentDataItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                      {loc.privacy.ownerDataTitle}
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {loc.privacy.ownerDataItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  3. {loc.privacy.geoTitle}
                </h3>
                <p className="text-xs">{loc.privacy.geoText}</p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  4. {loc.privacy.dataUsageTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {loc.privacy.dataUsageItems.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  5. {loc.privacy.dataSharingTitle}
                </h3>
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 text-xs leading-relaxed">
                  <strong className="block mb-1">Zero Commercial Data Monetization:</strong>
                  {loc.privacy.dataSharingHighlight}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  6. {loc.privacy.rightsTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {loc.privacy.rightsItems.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* 3. TERMS */}
          {activeTab === 'terms' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
            >
              <div className="border-b border-[#E5E7EB] dark:border-[#232933] pb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
                  <Scales className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  {loc.terms.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{loc.terms.subtitle}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.acceptTitle}
                </h3>
                <p>{loc.terms.acceptText}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.intermediaryTitle}
                </h3>
                <p className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs">{loc.terms.intermediaryText}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.zeroBrokerageTitle}
                </h3>
                <p className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 text-xs">
                  {loc.terms.zeroBrokerageText}
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.conductTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {loc.terms.conductItems.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.ownerObligationsTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {loc.terms.ownerObligationsItems.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.terms.liabilityTitle}
                </h3>
                <p className="text-xs">{loc.terms.liabilityText}</p>
              </div>
            </motion.div>
          )}

          {/* 4. LISTING POLICY */}
          {activeTab === 'listing-policy' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
            >
              <div className="border-b border-[#E5E7EB] dark:border-[#232933] pb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
                  <Buildings className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  {loc.listingPolicy.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{loc.listingPolicy.subtitle}</p>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.listingPolicy.standardsTitle}
                </h3>
                <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-t border-[#E5E7EB] dark:border-[#232933]">
                  {loc.listingPolicy.standardsItems.map((item, idx) => (
                    <div key={idx} className="py-3.5 flex items-start gap-2.5 text-xs">
                      <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" weight="fill" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-rose-700 dark:text-rose-400">
                  {loc.listingPolicy.bannedPracticesTitle}
                </h3>
                <div className="space-y-2">
                  {loc.listingPolicy.bannedPracticesItems.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-600 dark:bg-rose-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.listingPolicy.photoStandardsTitle}
                </h3>
                <p className="text-xs">{loc.listingPolicy.photoStandardsText}</p>
              </div>
            </motion.div>
          )}

          {/* 5. GRIEVANCE */}
          {activeTab === 'grievance' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed"
            >
              <div className="border-b border-[#E5E7EB] dark:border-[#232933] pb-5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
                  <EnvelopeSimple className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
                  {loc.grievance.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">{loc.grievance.subtitle}</p>
              </div>
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  {loc.grievance.officerTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] space-y-1">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Designated Officer</span>
                    <p className="text-[#0F172A] dark:text-[#F3F4F6] font-bold text-sm">{loc.grievance.officerName}</p>
                    <p className="text-[#64748B] dark:text-[#9CA3AF]">{loc.grievance.officerRole}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] space-y-1">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Direct Emails</span>
                    <p className="font-bold text-sm">
                      <a href="mailto:support@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">
                        support@imprince.me
                      </a>
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                      Tech:{' '}
                      <a href="mailto:developer@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">
                        developer@imprince.me
                      </a>
                    </p>
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs space-y-1">
                  <strong className="text-[#0F172A] dark:text-[#F3F4F6]">{loc.grievance.slaTitle}:</strong>
                  <p>{loc.grievance.slaText}</p>
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-[#F8F9FB] dark:bg-[#1C222D] text-xs space-y-1">
                <strong className="text-[#0F172A] dark:text-[#F3F4F6]">{loc.grievance.cyberCoopTitle}</strong>
                <p>{loc.grievance.cyberCoopText}</p>
              </div>
              <div className="p-6 rounded-2xl bg-[#0F766E]/6 dark:bg-[#2DD4BF]/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                    Report a Fraudulent PG, Fake Listing or Abuse
                  </h4>
                  <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-1">
                    Our moderation desk takes immediate action against deceptive listings or scammers.
                  </p>
                </div>
                <a
                  href="mailto:support@imprince.me?subject=Reporting%20Listing%20or%20Security%20Issue%20-%20Studolink"
                  className="px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
                >
                  Send grievance report
                </a>
              </div>
            </motion.div>
          )}
        </div>

        {/* Bottom Quick Links — hairline editorial strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 border-t border-[#E5E7EB] dark:border-[#232933]">
          <Link to="/search" className="py-6 group">
            <Buildings className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] mb-2" weight="duotone" />
            <h4 className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
              Find Verified PGs &amp; Libraries
            </h4>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Browse student accommodations in your city.
            </p>
          </Link>
          <Link to="/marketplace" className="py-6 group border-t sm:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
            <Storefront className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] mb-2" weight="duotone" />
            <h4 className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
              Student Marketplace
            </h4>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Buy and sell books, cycles, coolers safely.
            </p>
          </Link>
          <Link to="/budget" className="py-6 group border-t sm:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
            <Scales className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] mb-2" weight="duotone" />
            <h4 className="font-display text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
              Student Budget Calculator
            </h4>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Plan monthly living allowance clearly.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
