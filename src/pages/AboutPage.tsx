import { Link } from 'react-router-dom';
import { Building2, Mail, ExternalLink, ArrowRight } from 'lucide-react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { SEOHead } from '../components/common/SEOHead';
import { APP_CONFIG } from '../lib/appConfig';

export default function AboutPage() {
  const pillars = [
    {
      title: 'Verified listings',
      desc: 'Checked photos, listed amenities, transparent sub-meter rates and real student reviews.',
    },
    {
      title: 'Zero brokerage',
      desc: 'Connect directly with PG owners, hostel managers and mess operators without paying commission.',
    },
    {
      title: 'Habit-based roommates',
      desc: 'Match with fellow exam aspirants by study hours, diet, budget and preferred locality.',
    },
    {
      title: 'Student marketplace',
      desc: 'Buy, sell or donate study modules, furniture, coolers and cycles with nearby seniors.',
    },
  ];

  const milestones = [
    { number: '12+', label: 'Major coaching hubs' },
    { number: '0%', label: 'Student brokerage fee' },
    { number: '5,000+', label: 'Students assisted' },
    { number: '24/7', label: 'AI & helpline access' },
  ];

  return (
    <div className="min-h-screen">
      <SEOHead />
      <PersonalPageHeader
        title="About Studolink"
        subtitle="Built to make student living transparent, safe and affordable across India"
        icon={Building2}
        exitUrl="/"
        backLabel="Home"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 mb-20 md:mb-12">
        {/* Hero */}
        <section className="space-y-4 max-w-3xl">
          <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">Our mission</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] text-balance leading-tight">
            Making student life safe, affordable and focused.
          </h1>
          <p className="text-base text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
            Studolink solves the everyday challenges faced by students moving to cities like Kota, Patna, Delhi, Pune, Sikar and Prayagraj — helping them find reliable stays, quiet libraries and clean food without broker fees.
          </p>
        </section>

        {/* Stats row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-[#E5E7EB] dark:border-[#232933] py-6">
          {milestones.map((m) => (
            <div key={m.label}>
              <div className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                {m.number}
              </div>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">{m.label}</p>
            </div>
          ))}
        </section>

        {/* Pillars */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              What makes Studolink different
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Designed from firsthand student experience with brokerage, noisy rooms and unreliable mess food.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {pillars.map((p, idx) => (
              <div
                key={p.title}
                className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-6 space-y-2"
              >
                <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                  {p.title}
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Founder Section (preserving /founder.jpg with object-cover object-top) */}
        <section className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-6 sm:p-10">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="shrink-0">
              <div className="w-36 h-48 sm:w-44 sm:h-56 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#1C222D]">
                <img
                  src="/founder.jpg"
                  alt="Prince Raj - Founder & Architect of Studolink"
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/logo.png';
                  }}
                />
              </div>
            </div>

            <div className="flex-1 text-center md:text-left space-y-4">
              <div>
                <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                  Founder &amp; Software Architect
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-0.5">
                  Prince Raj
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
                &ldquo;Every student traveling to coaching hubs like Kota, Patna or Delhi deserves transparent housing, clean food and quiet study spaces without paying steep broker fees. Studolink was built to make that simple and honest.&rdquo;
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                <a
                  href="mailto:Founder@imprince.me"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                  Founder@imprince.me
                </a>
                <a
                  href="https://www.linkedin.com/in/princeraj-in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://github.com/princeraj-in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.instagram.com/princerjjjjj?stkn=MWhnMHp1c3UyM2cwdA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  Instagram <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom quick links */}
        <section className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#E5E7EB] dark:border-[#232933] text-sm text-[#64748B] dark:text-[#9CA3AF]">
          <p>
            Contact: <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-medium">{APP_CONFIG.supportEmail}</a>
          </p>
          <div className="flex items-center gap-5">
            <Link to="/search" className="inline-flex items-center gap-1 font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:text-[#0F766E] dark:hover:text-[#2DD4BF]">
              Explore stays <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/legal" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF]">Privacy &amp; Terms</Link>
            <Link to="/help" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF]">Help Desk</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
