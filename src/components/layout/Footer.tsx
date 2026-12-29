import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowUp, ExternalLink } from 'lucide-react';
import { useLocationContext } from '../../contexts/LocationContext';
import { APP_CONFIG } from '../../lib/appConfig';

export function Footer() {
  const { userLocation, openLocationModal } = useLocationContext();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-[#475569] dark:text-[#9CA3AF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/logo.svg';
                }}
                alt="Studolink"
                className="h-8 w-8 object-contain rounded-lg"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
                Studolink
              </span>
            </Link>

            <p className="text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed max-w-sm">
              Zero-brokerage student directory connecting aspirants across India with verified PGs, study libraries, mess services, roommates, and second-hand essentials.
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>{userLocation?.city || 'All India'}</span>
                <span className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold">Change</span>
              </button>

              <a
                href="https://studolink.imprince.me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-medium"
              >
                studolink.imprince.me
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Services</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/search?category=PG%20%2F%20Hostel" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">PGs &amp; Hostels</Link></li>
              <li><Link to="/search?category=Mess%20%2F%20Tiffin" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Mess &amp; Tiffin</Link></li>
              <li><Link to="/search?category=Library" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Study Libraries</Link></li>
              <li><Link to="/marketplace" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Marketplace</Link></li>
              <li><Link to="/roommates" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Roommates</Link></li>
              <li><Link to="/budget" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Budget Planner</Link></li>
            </ul>
          </div>

          {/* Student Hubs */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Top Hubs</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/search" state={{ city: 'Kota' }} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Kota</Link></li>
              <li><Link to="/search" state={{ city: 'Patna' }} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Patna</Link></li>
              <li><Link to="/search" state={{ city: 'Delhi' }} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Delhi NCR</Link></li>
              <li><Link to="/search" state={{ city: 'Sikar' }} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Sikar</Link></li>
              <li><Link to="/search" state={{ city: 'Prayagraj' }} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Prayagraj</Link></li>
              <li><Link to="/hubs" className="text-[#0F766E] dark:text-[#2DD4BF] font-medium hover:underline">All hubs</Link></li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Support &amp; Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">About Us</Link></li>
              <li><Link to="/help" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Help &amp; FAQs</Link></li>
              <li><Link to="/chat" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">AI Mitra Guide</Link></li>
              <li><Link to="/privacy" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Terms of Service</Link></li>
              <li><Link to="/safety" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Safety Advisory</Link></li>
            </ul>
          </div>

          {/* Owners & Contact */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Contribute</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/add-listing" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors font-medium text-[#0F172A] dark:text-[#F3F4F6]">List a property</Link></li>
              <li><Link to="/sell-item" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">Sell study gear</Link></li>
              <li><a href={`mailto:${APP_CONFIG.supportEmail}`} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors break-all">{APP_CONFIG.supportEmail}</a></li>
              <li><a href={`mailto:${APP_CONFIG.developerEmail}`} className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors break-all">{APP_CONFIG.developerEmail}</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Helpline & Intermediary Notice */}
      <div className="border-t border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#0E1116]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>
              Student Safety &amp; Mental Health — Tele-MANAS: <strong className="text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">14416</strong> (Toll Free) · Emergency: <strong className="text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">112</strong>
            </p>
            <Link to="/legal?tab=grievance" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
              Grievance Officer (IT Act 2000)
            </Link>
          </div>
          <p className="leading-relaxed">
            Studolink is a student directory connecting aspirants with independent property owners under Section 79 of the Information Technology Act, 2000. Always inspect premises physically before paying any advance deposit.
          </p>
        </div>
      </div>

      {/* Bottom Copyright + Founder attribution (preserving /founder.jpg object-top) */}
      <div className="border-t border-[#E5E7EB] dark:border-[#232933]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 md:pb-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#9CA3AF]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span>© {new Date().getFullYear()} Studolink</span>
            <span aria-hidden="true">·</span>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors group"
            >
              <img
                src="/founder.jpg"
                alt="Prince Raj"
                className="w-6 h-6 rounded-full object-cover object-top border border-[#E5E7EB] dark:border-[#232933]"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <span>
                Built by <strong className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">Prince Raj</strong>
              </span>
            </Link>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#232933] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
