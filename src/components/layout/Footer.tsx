import { Link } from 'react-router-dom';
import { MapPin, ArrowUp, ArrowUpRight } from '@phosphor-icons/react';
import { useLocationContext } from '../../contexts/LocationContext';
import { APP_CONFIG } from '../../lib/appConfig';

export function Footer() {
  const { userLocation, openLocationModal } = useLocationContext();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#0E1116] text-[#475569] dark:text-[#9CA3AF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/logo.svg';
                }}
                alt="Studolink"
                className="h-7 w-7 object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-lg font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6]">
                Studolink
              </span>
            </Link>

            <p className="text-[14px] text-[#64748B] dark:text-[#9CA3AF] leading-relaxed max-w-sm">
              Zero-brokerage student directory connecting aspirants across India directly with PGs, study libraries, mess plans, flatmates, and pre-owned essentials.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#151921] text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50 transition-colors cursor-pointer"
              >
                <MapPin size={14} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>{userLocation?.city || 'All India'}</span>
                <span className="text-[#94A3B8] dark:text-[#6B7280]">·</span>
                <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Change</span>
              </button>

              <a
                href="https://studolink.imprince.me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
              >
                <span>studolink.imprince.me</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>

          {/* 3 Clean Editorial Link Columns */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Explore</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link to="/search?category=PG%20%2F%20Hostel" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">PGs &amp; Hostels</Link></li>
              <li><Link to="/search?category=Library" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Study Libraries</Link></li>
              <li><Link to="/search?category=Mess%20%2F%20Tiffin" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Mess &amp; Tiffin</Link></li>
              <li><Link to="/marketplace" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Marketplace</Link></li>
              <li><Link to="/roommates" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Roommates</Link></li>
              <li><Link to="/budget" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Budget Planner</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Hubs &amp; Hosts</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link to="/search" state={{ city: 'Kota' }} className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Kota</Link></li>
              <li><Link to="/search" state={{ city: 'Delhi' }} className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Delhi NCR</Link></li>
              <li><Link to="/search" state={{ city: 'Patna' }} className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Patna</Link></li>
              <li><Link to="/hubs" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">All student hubs</Link></li>
              <li><Link to="/add-listing" className="font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline">List a property</Link></li>
              <li><Link to="/sell-item" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Sell study gear</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Support &amp; Legal</h4>
            <ul className="space-y-2.5 text-[13px]">
              <li><Link to="/about" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">About Studolink</Link></li>
              <li><Link to="/help" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Help Center</Link></li>
              <li><Link to="/chat" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">AI Mitra Guide</Link></li>
              <li><Link to="/safety" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Safety Advisory</Link></li>
              <li><Link to="/privacy" className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors">Privacy &amp; Terms</Link></li>
              <li><a href={`mailto:${APP_CONFIG.supportEmail}`} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">{APP_CONFIG.supportEmail}</a></li>
            </ul>
          </div>
        </div>

        {/* Quiet Safety Notice */}
        <div className="mt-12 pt-6 border-t border-[#F1F5F9] dark:border-[#1C222D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <p className="leading-relaxed max-w-3xl">
            Helplines: Tele-MANAS <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">14416</span> · Emergency <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">112</span> · Intermediary platform under IT Act, 2000 Sec. 79. Always inspect rooms in person before paying.
          </p>
          <Link to="/legal?tab=grievance" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap shrink-0">
            Grievance Officer
          </Link>
        </div>

        {/* Bottom Copyright + Founder Attribution (preserving /founder.jpg object-top) */}
        <div className="mt-6 pt-6 border-t border-[#F1F5F9] dark:border-[#1C222D] pb-16 md:pb-0 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <span>© {new Date().getFullYear()} Studolink</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors group"
            >
              <img
                src="/founder.jpg"
                alt="Prince Raj"
                className="w-6 h-6 rounded-full object-cover object-top ring-1 ring-[#E5E7EB] dark:ring-[#232933]"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <span>
                Crafted by <strong className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">Prince Raj</strong>
              </span>
            </Link>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] hover:bg-[#F8F9FB] dark:hover:bg-[#151921] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            <ArrowUp size={13} weight="bold" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
