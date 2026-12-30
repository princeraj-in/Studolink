import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Question,
  MagnifyingGlass,
  EnvelopeSimple,
  Wrench,
  PhoneCall,
  ChatCircleDots,
  CaretDown,
  PaperPlaneTilt,
  ArrowRight,
} from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { LanguageSelector } from '../components/common/LanguageSelector';
import { useLanguage } from '../contexts/LanguageContext';
import { LOCALIZED_FAQS, HELP_UI_TEXT } from '../lib/translations/helpTranslations';
import { APP_CONFIG } from '../lib/appConfig';
import { SEOHead } from '../components/common/SEOHead';
import { toast } from 'sonner';

export default function Help() {
  const { language } = useLanguage();
  const ui = HELP_UI_TEXT[language] || HELP_UI_TEXT.hinglish;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFaq, setExpandedFaq] = useState<string | null>('zero-brokerage');

  const [issueType, setIssueType] = useState<'support' | 'developer'>('support');
  const [name, setName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [message, setMessage] = useState('');

  const filteredFaqs = useMemo(() => {
    return LOCALIZED_FAQS.filter((faq) => {
      const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const currentQuestion = (faq.question[language] || faq.question.en).toLowerCase();
      const currentAnswer = (faq.answer[language] || faq.answer.en).toLowerCase();
      return matchesCategory && (!q || currentQuestion.includes(q) || currentAnswer.includes(q));
    });
  }, [searchQuery, selectedCategory, language]);

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error(language === 'hi' ? 'कृपया अपनी समस्या या संदेश लिखें।' : 'Please enter your message.');
      return;
    }
    const targetEmail = issueType === 'developer' ? APP_CONFIG.developerEmail : APP_CONFIG.supportEmail;
    const subject = encodeURIComponent(
      issueType === 'developer'
        ? `[App Bug / Technical Issue] ${name || 'User'}`
        : `[Student Support Inquiry] ${name || 'User'}`
    );
    const body = encodeURIComponent(
      `Name: ${name || 'Not provided'}\nUser Email: ${userEmail || 'Not provided'}\nType: ${issueType === 'developer' ? 'App Working Problem' : 'General / Student Help'}\n\nDescription:\n${message}\n\nURL: ${window.location.href}`
    );
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    toast.success(`Opening email client for ${targetEmail}`);
  };

  const categoriesList = [
    { id: 'all', label: ui.categories.all },
    { id: 'students', label: ui.categories.students },
    { id: 'owners', label: ui.categories.owners },
    { id: 'marketplace', label: ui.categories.marketplace },
    { id: 'roommates', label: ui.categories.roommates },
    { id: 'technical', label: ui.categories.technical },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1116]">
      <SEOHead />
      <PersonalPageHeader
        title={ui.heroTitle}
        subtitle={ui.heroSubtitle}
        icon={Question}
        exitUrl="/"
        backLabel="Home"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 pb-24 md:pb-16">
        <LanguageSelector variant="banner" />

        {/* Search Hero */}
        <section className="space-y-4 text-center max-w-2xl mx-auto pt-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            {ui.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#9CA3AF]">{ui.heroSubtitle}</p>
          <div className="relative pt-2">
            <MagnifyingGlass
              className="absolute left-5 top-[calc(50%+4px)] -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]"
              weight="bold"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full pl-12 pr-16 py-3.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-5 top-[calc(50%+4px)] -translate-y-1/2 text-xs text-[#0F766E] dark:text-[#2DD4BF] font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Support Channels — open hairline editorial grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-2 border-y border-[#E5E7EB] dark:border-[#232933]">
          <div className="py-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <EnvelopeSimple className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                Student Support
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                Room help, owner issues or reporting fake listings.
              </p>
              <p className="text-xs font-medium text-[#111827] dark:text-[#F3F4F6] break-all lowercase">
                {APP_CONFIG.supportEmail}
              </p>
            </div>
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
            >
              Email support <ArrowRight className="w-3.5 h-3.5" weight="bold" />
            </a>
          </div>

          <div className="py-6 flex flex-col justify-between gap-4 border-t sm:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
            <div className="space-y-2">
              <Wrench className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                Technical Support
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                Login glitches, bugs or app issues.
              </p>
              <p className="text-xs font-medium text-[#111827] dark:text-[#F3F4F6] break-all lowercase">
                {APP_CONFIG.developerEmail}
              </p>
            </div>
            <a
              href={`mailto:${APP_CONFIG.developerEmail}?subject=%5BApp%20Bug%5D%20Studolink`}
              className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
            >
              Report bug <ArrowRight className="w-3.5 h-3.5" weight="bold" />
            </a>
          </div>

          <div className="py-6 flex flex-col justify-between gap-4 border-t lg:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
            <div className="space-y-2">
              <ChatCircleDots className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF]" weight="duotone" />
              <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                AI Mitra Guide
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                Rent estimates, coaching areas and food rates.
              </p>
            </div>
            <Link
              to="/chat"
              className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
            >
              Open chat <ArrowRight className="w-3.5 h-3.5" weight="bold" />
            </Link>
          </div>

          <div className="py-6 flex flex-col justify-between gap-4 border-t lg:border-t-0 border-[#E5E7EB] dark:border-[#232933]">
            <div className="space-y-2">
              <PhoneCall className="w-6 h-6 text-rose-600 dark:text-rose-400" weight="duotone" />
              <h3 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                Emergency Helplines
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] tabular-nums leading-relaxed">
                Tele-MANAS: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">14416</strong>
                <br />
                Emergency: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">112</strong>
              </p>
            </div>
            <a
              href="tel:14416"
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1"
            >
              Call 14416 <ArrowRight className="w-3.5 h-3.5" weight="bold" />
            </a>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                Frequently asked questions
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
                {language === 'hi' ? 'सामान्य प्रश्न और उनके उत्तर' : 'Quick answers for students and owners'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {categoriesList.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0E1116]'
                      : 'bg-[#F1F5F9] dark:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] dark:border-[#232933] divide-y divide-[#E5E7EB] dark:divide-[#232933]">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => {
                const isExpanded = expandedFaq === faq.id;
                const qText = faq.question[language] || faq.question.en;
                const aText = faq.answer[language] || faq.answer.en;
                const actionText = faq.action ? faq.action.text[language] || faq.action.text.en : '';
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isExpanded ? null : faq.id)}
                      className="w-full py-5 flex items-center justify-between text-left gap-4 cursor-pointer group"
                    >
                      <span className="font-display font-semibold text-[15px] text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
                        {qText}
                      </span>
                      <CaretDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-[#0F766E] dark:text-[#2DD4BF]' : ''
                        }`}
                        weight="bold"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed space-y-3 pr-8">
                            <p>{aText}</p>
                            {faq.action && (
                              <Link
                                to={faq.action.url}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
                              >
                                {actionText} <ArrowRight className="w-3 h-3" weight="bold" />
                              </Link>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-sm text-[#64748B] dark:text-[#9CA3AF]">
                No matching questions found.
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="ml-2 text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Contact Form + Founder Desk (preserving /founder.jpg object-top) */}
        <section className="rounded-3xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-6 sm:p-8 space-y-7">
          <div className="pb-6 border-b border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <img
                src="/founder.jpg"
                alt="Prince Raj - Founder of Studolink"
                className="w-14 h-14 rounded-full object-cover object-top ring-1 ring-[#E5E7EB] dark:ring-[#232933] shrink-0"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <div>
                <h4 className="font-display text-[15px] font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  Prince Raj{' '}
                  <span className="font-normal text-[#64748B] dark:text-[#9CA3AF]">
                    · Founder &amp; Architect
                  </span>
                </h4>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                  Direct escalation desk for serious student grievances or platform bugs.
                </p>
              </div>
            </div>
            <a
              href="mailto:founder@imprince.me?subject=[Founder%20Desk]%20Student%20Inquiry"
              className="px-4 py-2 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0"
            >
              Email Founder
            </a>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              {ui.contactTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">{ui.contactSubtitle}</p>
          </div>

          <form onSubmit={handleSendEmail} className="space-y-4">
            <div className="inline-flex p-1 rounded-full bg-[#F1F5F9] dark:bg-[#0E1116]">
              <button
                type="button"
                onClick={() => setIssueType('support')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  issueType === 'support'
                    ? 'bg-white dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs'
                    : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {ui.typeGeneral}
              </button>
              <button
                type="button"
                onClick={() => setIssueType('developer')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  issueType === 'developer'
                    ? 'bg-white dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs'
                    : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {ui.typeTech}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={ui.nameLabel}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
              />
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder={ui.emailLabel}
                className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
              />
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder={ui.messagePlaceholder}
              className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] resize-none"
            />

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer"
            >
              <PaperPlaneTilt className="w-4 h-4" weight="fill" />
              <span>{ui.submitBtn}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
