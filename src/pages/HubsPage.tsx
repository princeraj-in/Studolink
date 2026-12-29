import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, MagnifyingGlass, ArrowRight, Calculator } from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { SEOHead } from '../components/common/SEOHead';
import { useLocationContext } from '../contexts/LocationContext';

interface HubDetail {
  id: string;
  name: string;
  state: string;
  tagline: string;
  avgRent: string;
  topClusters: string[];
  popularFor: string;
}

const HUBS_DATA: HubDetail[] = [
  {
    id: 'kota',
    name: 'Kota',
    state: 'Rajasthan',
    tagline: 'IIT-JEE & NEET-UG coaching capital',
    avgRent: '₹5,500 – ₹12,000/mo',
    topClusters: ['Landmark City', 'Talwandi', 'Vigyan Nagar', 'Mahaveer Nagar', 'Coral Park'],
    popularFor: 'NEET & JEE coaching clusters with 24/7 library network',
  },
  {
    id: 'patna',
    name: 'Patna',
    state: 'Bihar',
    tagline: 'Bihar education & competitive exam hub',
    avgRent: '₹4,000 – ₹9,000/mo',
    topClusters: ['Boring Road', 'Kankarbagh', 'Bazar Samiti', 'Musallahpur Hat'],
    popularFor: 'BPSC, SSC, Railway, NEET & JEE aspirants',
  },
  {
    id: 'delhi',
    name: 'New Delhi',
    state: 'Delhi NCR',
    tagline: 'UPSC Civil Services & university hub',
    avgRent: '₹8,000 – ₹18,000/mo',
    topClusters: ['Mukherjee Nagar', 'Old Rajinder Nagar', 'Karol Bagh', 'North Campus'],
    popularFor: 'UPSC, Judiciary, CUET & postgraduate studies',
  },
  {
    id: 'sikar',
    name: 'Sikar',
    state: 'Rajasthan',
    tagline: 'Growing medical & engineering hub',
    avgRent: '₹4,500 – ₹9,500/mo',
    topClusters: ['Piprali Road', 'Nawalgarh Road', 'Silver Jubilee Road'],
    popularFor: 'NEET-UG, JEE Main & NDA coaching',
  },
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    tagline: 'Engineering & university hub',
    avgRent: '₹6,500 – ₹14,000/mo',
    topClusters: ['Kothrud', 'Viman Nagar', 'Hinjawadi', 'FC Road'],
    popularFor: 'Engineering, design, MBA & MPSC preparation',
  },
  {
    id: 'lucknow',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    tagline: 'Central UP competitive & medical hub',
    avgRent: '₹4,500 – ₹10,000/mo',
    topClusters: ['Hazratganj', 'Aliganj', 'Indira Nagar', 'Gomti Nagar'],
    popularFor: 'UPPSC, NEET, JEE & banking exams',
  },
  {
    id: 'indore',
    name: 'Indore',
    state: 'Madhya Pradesh',
    tagline: 'MP education & student city',
    avgRent: '₹5,000 – ₹11,000/mo',
    topClusters: ['Bhawarkua', 'Geeta Bhawan', 'Vijay Nagar', 'Old Palasia'],
    popularFor: 'MPPSC, CAT, NEET & JEE preparation',
  },
  {
    id: 'prayagraj',
    name: 'Prayagraj',
    state: 'Uttar Pradesh',
    tagline: 'Civil services & university hub',
    avgRent: '₹3,500 – ₹7,500/mo',
    topClusters: ['Katra', 'Civil Lines', 'Salori', 'Allahpur'],
    popularFor: 'UPPSC, Judiciary, SSC & Railway aspirants',
  },
];

export default function HubsPage() {
  const [search, setSearch] = useState('');
  const { setManualLocation } = useLocationContext();
  const navigate = useNavigate();

  const filteredHubs = HUBS_DATA.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.state.toLowerCase().includes(search.toLowerCase()) ||
      h.topClusters.some((c) => c.toLowerCase().includes(search.toLowerCase())) ||
      h.popularFor.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectHub = (hub: HubDetail) => {
    setManualLocation(hub.name, hub.state);
    navigate('/search', { state: { city: hub.name } });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <SEOHead />
      <PersonalPageHeader
        title="Student hubs"
        subtitle="Major coaching clusters, typical rent & verified stays across India"
        icon={MapPin}
        exitUrl="/"
        backLabel="Home"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-24 md:pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              Choose your study city
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-[#9CA3AF] mt-2 leading-relaxed">
              Compare typical monthly living costs and jump directly into top coaching neighborhoods.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <MagnifyingGlass
              className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF]"
              weight="bold"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, area or exam..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors"
            />
          </div>
        </div>

        {filteredHubs.length > 0 ? (
          <div className="border-t border-[#E5E7EB] dark:border-[#232933] grid grid-cols-1 md:grid-cols-2 gap-x-10">
            {filteredHubs.map((hub) => (
              <div
                key={hub.id}
                className="py-7 border-b border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-5 group"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors">
                        {hub.name}
                      </h2>
                      <span className="text-xs text-[#64748B] dark:text-[#9CA3AF] shrink-0">
                        {hub.state}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums shrink-0">
                      {hub.avgRent}
                    </span>
                  </div>

                  <p className="text-sm text-[#475569] dark:text-[#9CA3AF]">{hub.tagline}</p>

                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                    <span className="font-semibold text-[#0F172A] dark:text-[#E5E7EB]">Areas:</span>{' '}
                    {hub.topClusters.join(' · ')}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{hub.popularFor}</p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className="py-2 px-5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Explore {hub.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" weight="bold" />
                  </button>
                  <Link
                    to={`/budget?city=${encodeURIComponent(hub.name)}`}
                    className="py-2 px-4 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Calculator className="w-3.5 h-3.5" weight="duotone" />
                    <span>Budget</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center max-w-md mx-auto">
            <p className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              No hubs match &ldquo;{search}&rdquo;
            </p>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Try searching Kota, Patna, Delhi, Sikar, Pune, Lucknow, Indore, or Prayagraj.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-5 px-5 py-2 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] cursor-pointer"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
