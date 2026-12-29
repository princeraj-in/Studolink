import React from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { Listing } from '../../types';

interface AdminHubsTabProps {
  listings: Listing[];
  onFilterByCity: (city: string) => void;
}

export const AdminHubsTab: React.FC<AdminHubsTabProps> = ({
  listings,
  onFilterByCity,
}) => {
  const hubs = [
    { name: 'Kota', state: 'Rajasthan', description: 'Major coaching cluster for JEE & NEET aspirants', topAreas: 'Indraprastha, Vigyan Nagar, Talwandi, Landmark City' },
    { name: 'Patna', state: 'Bihar', description: 'Primary hub for BPSC, SSC, Railway & state entrance tests', topAreas: 'Boring Road, Kankarbagh, Bazar Samiti, Musallahpur' },
    { name: 'Delhi', state: 'Delhi NCR', description: 'UPSC Civil Services, SSC, DU college PG corridors', topAreas: 'Old Rajinder Nagar, Mukherjee Nagar, Laxmi Nagar, GTB Nagar' },
    { name: 'Sikar', state: 'Rajasthan', description: 'Rapidly emerging coaching capital for medical & defense', topAreas: 'Piprali Road, Nawalgarh Road, Palwas Road' },
    { name: 'Bengaluru', state: 'Karnataka', description: 'Engineering, coding bootcamps & tech coaching academies', topAreas: 'Koramangala, BTM Layout, HSR Layout, Marathahalli' },
    { name: 'Lucknow', state: 'Uttar Pradesh', description: 'UPPCS, Defence, Medical & Banking exam centers', topAreas: 'Aliganj, Gomti Nagar, Hazratganj, Kapoorthala' },
    { name: 'Prayagraj', state: 'Uttar Pradesh', description: 'Historic center for Judicial services, UPSC & State PCS', topAreas: 'Civil Lines, Katra, Salori, Teliyarganj' },
    { name: 'Jaipur', state: 'Rajasthan', description: 'Rajasthan Administrative Services, CA & Govt Exam hub', topAreas: 'Gopalpura Bypass, Tonk Phatak, Lal Kothi, Malviya Nagar' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2">
          <MapPin className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
          Educational Hubs
        </h3>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          Operational cities where students search for PGs, libraries, and food services.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {hubs.map((hub) => {
          const cityListings = listings.filter(l => l.city?.toLowerCase() === hub.name.toLowerCase());
          const pgCount = cityListings.filter(l => l.category?.toLowerCase().includes('pg') || l.category?.toLowerCase().includes('hostel')).length;
          const messCount = cityListings.filter(l => l.category?.toLowerCase().includes('mess') || l.category?.toLowerCase().includes('tiffin')).length;
          const libCount = cityListings.filter(l => l.category?.toLowerCase().includes('library')).length;

          return (
            <div
              key={hub.name}
              className="p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h4 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      {hub.name}
                    </h4>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{hub.state}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums shrink-0">
                    {cityListings.length} total
                  </span>
                </div>

                <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed mb-4">
                  {hub.description}
                </p>

                <div className="p-3 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] space-y-1.5 text-xs mb-3 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">PGs & Hostels</span>
                    <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold">{pgCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Mess & Food</span>
                    <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold">{messCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B] dark:text-[#9CA3AF]">Study Libraries</span>
                    <span className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold">{libCount}</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#64748B] dark:text-[#6B7280] line-clamp-1">
                  Areas: {hub.topAreas}
                </p>
              </div>

              <button
                onClick={() => onFilterByCity(hub.name)}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#0F766E] dark:hover:bg-[#2DD4BF] text-[#0F172A] dark:text-[#F3F4F6] hover:text-white dark:hover:text-[#0E1116] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>View Listings</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
