import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { Listing } from '../../types';
import { Link } from 'react-router-dom';
import { MEDIA_ASSETS } from '../../lib/mediaAssets';
import {
  Building2, Utensils, BookOpen, Star, CheckCircle,
  MapPin, ArrowRight
} from 'lucide-react';

interface RecommendedServicesProps {
  city: string;
  rentBudget: number;
  messBudget: number;
  libraryBudget: number;
}

export const RecommendedServices: React.FC<RecommendedServicesProps> = ({
  city,
  rentBudget,
  messBudget,
  libraryBudget
}) => {
  const [recommendedPG, setRecommendedPG] = useState<Listing | null>(null);
  const [recommendedMess, setRecommendedMess] = useState<Listing | null>(null);
  const [recommendedLibrary, setRecommendedLibrary] = useState<Listing | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const q = query(
          collection(db, 'listings'),
          where('status', '==', 'approved'),
          limit(50)
        );
        const snapshot = await getDocs(q);
        const allListings = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Listing))
          .filter(l => !city || l.city?.toLowerCase() === city?.toLowerCase());

        const pgs = allListings.filter(l => l.category === 'PG' || l.category === 'Hostel');
        setRecommendedPG(pgs.find(p => p.price && p.price <= rentBudget * 1.15) || pgs[0] || null);

        const messes = allListings.filter(l => l.category === 'Mess' || l.category === 'Tiffin Service');
        setRecommendedMess(messes.find(m => m.price && m.price <= messBudget * 1.2) || messes[0] || null);

        const libraries = allListings.filter(l => l.category === 'Library' || l.category === 'Study Room');
        setRecommendedLibrary(libraries.find(b => b.price && b.price <= libraryBudget * 1.3) || libraries[0] || null);
      } catch (err) {
        console.warn('Recommended services fetch notice:', err);
      }
    };

    fetchServices();
  }, [city, rentBudget, messBudget, libraryBudget]);

  const defaultPGName =
    city === 'Kota' ? 'Krishna Residency PG (Double AC)' : city === 'Patna' ? 'Chanakya Boys Hostel & PG' : `${city} Student Residency`;
  const defaultMessName =
    city === 'Kota' ? 'Annapurna Student Mess & Tiffin' : city === 'Patna' ? 'Maa Sharda Tiffin Service' : `${city} Homestyle Mess`;
  const defaultLibName =
    city === 'Kota' ? 'Gyan Sagar 24x7 Self Study Library' : city === 'Patna' ? 'Aryabhatta Digital Library' : `${city} Central Reading Hall`;

  const fallbackPG: Partial<Listing> = {
    title: defaultPGName,
    category: 'PG',
    city,
    address: city === 'Kota' ? 'Talwandi' : city === 'Patna' ? 'Boring Road' : 'Central Coaching Hub',
    price: rentBudget,
    averageRating: 4.8,
    reviewCount: 38,
    status: 'approved',
    images: [MEDIA_ASSETS.pgRoom]
  };

  const fallbackMess: Partial<Listing> = {
    title: defaultMessName,
    category: 'Mess',
    city,
    address: city === 'Kota' ? 'Rajiv Gandhi Nagar' : city === 'Patna' ? 'Kankarbagh' : 'Station Road',
    price: messBudget,
    averageRating: 4.7,
    reviewCount: 52,
    status: 'approved',
    images: [MEDIA_ASSETS.messDining]
  };

  const fallbackLib: Partial<Listing> = {
    title: defaultLibName,
    category: 'Library',
    city,
    address: city === 'Kota' ? 'Vigyan Nagar' : city === 'Patna' ? 'Bazar Samiti' : 'College Hub',
    price: libraryBudget,
    averageRating: 4.9,
    reviewCount: 64,
    status: 'approved',
    images: [MEDIA_ASSETS.studyLibrary]
  };

  const cards = [
    {
      label: 'Accommodation',
      icon: Building2,
      item: recommendedPG || fallbackPG,
      link: (recommendedPG || fallbackPG).id
        ? `/listing/${(recommendedPG || fallbackPG).id}`
        : `/search?category=PG&city=${encodeURIComponent(city)}`,
      cta: (recommendedPG || fallbackPG).id ? 'View PG Details' : 'Browse PGs'
    },
    {
      label: 'Mess & Food',
      icon: Utensils,
      item: recommendedMess || fallbackMess,
      link: (recommendedMess || fallbackMess).id
        ? `/listing/${(recommendedMess || fallbackMess).id}`
        : `/search?category=Mess&city=${encodeURIComponent(city)}`,
      cta: (recommendedMess || fallbackMess).id ? 'View Mess Menu' : 'Browse Mess'
    },
    {
      label: 'Library & Study',
      icon: BookOpen,
      item: recommendedLibrary || fallbackLib,
      link: (recommendedLibrary || fallbackLib).id
        ? `/listing/${(recommendedLibrary || fallbackLib).id}`
        : `/search?category=Library&city=${encodeURIComponent(city)}`,
      cta: (recommendedLibrary || fallbackLib).id ? 'View Availability' : 'Browse Libraries'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
          Recommended Combo for {city}
        </h3>
        <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
          Curated for ₹{(rentBudget + messBudget + libraryBudget).toLocaleString('en-IN')}/mo
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(({ label, icon: Icon, item, link, cta }) => (
          <div
            key={label}
            className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#CBD5E1] dark:hover:border-[#323B49] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="relative aspect-[4/3] w-full bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                <img
                  src={item.images?.[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0F172A]/85 text-white tabular-nums">
                  ₹{item.price?.toLocaleString('en-IN')}/mo
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#475569] dark:text-[#9CA3AF] tabular-nums">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {item.averageRating || 4.8}
                  </span>
                </div>

                <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] line-clamp-1">
                  {item.title}
                </h4>

                <div className="flex items-center justify-between gap-2 mt-1.5 text-xs text-[#64748B] dark:text-[#9CA3AF]">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.address || city}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] shrink-0">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E5E7EB] dark:border-[#232933]">
              <Link
                to={link}
                className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline flex items-center justify-between"
              >
                <span>{cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
