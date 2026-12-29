import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Search, Mail, Wrench, PhoneCall, Bot, ChevronDown, Send, ArrowRight } from 'lucide-react';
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
    <div className="min-h-screen">
      <SEOHead />
      <PersonalPageHeader
        title={ui.heroTitle}
        subtitle={ui.heroSubtitle}
        icon={HelpCircle}
        exitUrl="/"
        backLabel="Home"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 mb-20 md:mb-12">
        <LanguageSelector variant="banner" />

        {/* Search Hero */}
        <section className="space-y-4 text-center max-w-2xl mx-auto pt-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
            {ui.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#9CA3AF]">{ui.heroSubtitle}</p>
          <div className="relative pt-2">
            <Search className="absolute left-4 top-[calc(50%+4px)] -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full pl-11 pr-14 py-3 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-[calc(50%+4px)] -translate-y-1/2 text-xs text-[#0F766E] dark:text-[#2DD4BF] font-medium cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Support Channels */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Mail className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">Student Support</h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Room help, owner issues or reporting fake listings.</p>
              <p className="text-xs font-mono text-[#0F172A] dark:text-[#F3F4F6] break-all">{APP_CONFIG.supportEmail}</p>
            </div>
            <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1">
              Email support <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Wrench className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">Technical Support</h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Login glitches, bugs or app issues.</p>
              <p className="text-xs font-mono text-[#0F172A] dark:text-[#F3F4F6] break-all">{APP_CONFIG.developerEmail}</p>
            </div>
            <a href={`mailto:${APP_CONFIG.developerEmail}?subject=%5BApp%20Bug%5D%20Studolink`} className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1">
              Report bug <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Bot className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">AI Mitra Guide</h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Rent estimates, coaching areas and food rates.</p>
            </div>
            <Link to="/chat" className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1">
              Open chat <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <PhoneCall className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">Emergency Helplines</h3>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                Tele-MANAS: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">14416</strong><br />
                Police / Emergency: <strong className="text-[#0F172A] dark:text-[#F3F4F6]">112</strong>
              </p>
            </div>
            <a href="tel:14416" className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1">
              Call 14416 <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                Frequently asked questions
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                {language === 'hi' ? 'सामान्य प्रश्न और उनके उत्तर' : 'Quick answers for students and owners'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {categoriesList.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                    selectedCategory === cat.id
                      ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#2DD4BF] dark:border-[#2DD4BF] dark:text-[#0E1116]'
                      : 'bg-white dark:bg-[#151921] border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden">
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
                      className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 cursor-pointer hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                    >
                      <span className="font-semibold text-sm text-[#0F172A] dark:text-[#F3F4F6]">{qText}</span>
                      <ChevronDown className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-[#0F766E] dark:text-[#2DD4BF]' : ''}`} />
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-5 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed space-y-3">
                        <p>{aText}</p>
                        {faq.action && (
                          <Link
                            to={faq.action.url}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline"
                          >
                            {actionText} <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-10 text-center text-sm text-[#64748B] dark:text-[#9CA3AF]">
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
        <section className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <img
                src="/founder.jpg"
                alt="Prince Raj - Founder of Studolink"
                className="w-14 h-14 rounded-full object-cover object-top border border-[#E5E7EB] dark:border-[#232933] shrink-0"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/logo.png';
                }}
              />
              <div>
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  Prince Raj <span className="font-normal text-[#64748B] dark:text-[#9CA3AF]">· Founder &amp; Architect</span>
                </h4>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
                  Direct escalation desk for serious student grievances or platform bugs.
                </p>
              </div>
            </div>
            <a
              href="mailto:Founder@imprince.me?subject=[Founder%20Desk]%20Student%20Inquiry"
              className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors whitespace-nowrap shrink-0"
            >
              Email Founder
            </a>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">{ui.contactTitle}</h2>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">{ui.contactSubtitle}</p>
          </div>

          <form onSubmit={handleSendEmail} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIssueType('support')}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                  issueType === 'support'
                    ? 'border-[#0F766E] bg-[#0F766E]/8 text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF]'
                    : 'border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF]'
                }`}
              >
                {ui.typeGeneral}
              </button>
              <button
                type="button"
                onClick={() => setIssueType('developer')}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                  issueType === 'developer'
                    ? 'border-[#0F766E] bg-[#0F766E]/8 text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF]'
                    : 'border-[#E5E7EB] dark:border-[#232933] text-[#475569] dark:text-[#9CA3AF]'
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
              />
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder={ui.emailLabel}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
              />
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder={ui.messagePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] resize-none"
            />

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{ui.submitBtn}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
