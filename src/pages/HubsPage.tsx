import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Search, ArrowRight, Calculator } from 'lucide-react';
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
    <div className="min-h-screen">
      <SEOHead />
      <PersonalPageHeader
        title="Student hubs"
        subtitle="Explore major coaching clusters, average rent and verified stays across India"
        icon={MapPin}
        exitUrl="/"
        backLabel="Home"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 mb-20 md:mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6]">
              Choose your study city
            </h1>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Compare typical monthly rent and jump straight to popular neighborhoods.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, area or exam..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHubs.map((hub) => (
            <div
              key={hub.id}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] p-5 flex flex-col justify-between transition-colors hover:border-[#CBD5E1] dark:hover:border-[#323B49]"
            >
              <div className="space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      {hub.name}
                    </h2>
                    <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{hub.state}</span>
                  </div>
                  <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">{hub.tagline}</p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#232933] space-y-2.5 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Typical rent</p>
                    <p className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums mt-0.5">
                      {hub.avgRent}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Key areas</p>
                    <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                      {hub.topClusters.join(' · ')}
                    </p>
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
                    {hub.popularFor}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F1F5F9] dark:border-[#232933] grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectHub(hub)}
                  className="py-2 px-3 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  to={`/budget?city=${encodeURIComponent(hub.name)}`}
                  className="py-2 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#232933] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Budget</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
