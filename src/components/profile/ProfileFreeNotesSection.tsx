import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { MarketplaceItem } from '../../types';
import { collection, query, where, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Heart,
  ArrowRight,
  Plus,
  Trash,
  Check,
} from '@phosphor-icons/react';
import { toast } from 'sonner';

export function ProfileFreeNotesSection() {
  const { currentUser } = useAuth();
  const [myFreeItems, setMyFreeItems] = useState<MarketplaceItem[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const fetchFree = async () => {
      try {
        const q = query(
          collection(db, 'marketplace_items'),
          where('sellerId', '==', currentUser.uid)
        );
        const snapshot = await getDocs(q);
        const allItems = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as MarketplaceItem));
        const freeItems = allItems.filter(item => item.price === 0 || item.title.toLowerCase().includes('free'));
        setMyFreeItems(freeItems);
      } catch (err) {
        console.warn('Could not fetch free items:', err);
      }
    };
    fetchFree();
  }, [currentUser]);

  const handleMarkClaimed = async (itemId: string) => {
    try {
      await updateDoc(doc(db, 'marketplace_items', itemId), { status: 'sold' });
      setMyFreeItems(prev => prev.map(item => (item.id === itemId ? { ...item, status: 'sold' } : item)));
      toast.success('Marked as handed over! Thank you for helping juniors.');
    } catch {
      toast.error('Could not update status');
    }
  };

  const handleDelete = async (itemId: string) => {
    if (confirm('Are you sure you want to remove this free study donation?')) {
      try {
        await deleteDoc(doc(db, 'marketplace_items', itemId));
        setMyFreeItems(prev => prev.filter(item => item.id !== itemId));
        toast.success('Donation listing removed.');
      } catch {
        toast.error('Could not delete donation');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6]">
            Free books &amp; notes exchange
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
            Pass extra coaching modules to juniors for ₹0 or claim donated notes.
          </p>
        </div>

        <Link
          to="/marketplace?category=FreeStudy"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline shrink-0"
        >
          <span>Browse ₹0 material</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E5E7EB] dark:border-[#232933] pt-7">
        <div className="space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <Heart size={24} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
            <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              Donate for ₹0
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
              Share completed coaching modules, handwritten formula sheets, or PYQ books directly with juniors.
            </p>
          </div>
          <div>
            <Link
              to="/sell-item?type=free"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors"
            >
              <Plus size={14} weight="bold" />
              <span>Donate study material</span>
            </Link>
          </div>
        </div>

        <div className="space-y-4 flex flex-col justify-between md:border-l md:border-[#E5E7EB] dark:md:border-[#232933] md:pl-8">
          <div className="space-y-2">
            <BookOpen size={24} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
            <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
              Claim free material
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
              Explore free revision notes, mindmaps, and question banks shared by seniors in your city.
            </p>
          </div>
          <div>
            <Link
              to="/marketplace?category=FreeStudy"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E5E7EB] dark:border-[#323B49] bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] font-semibold text-xs transition-colors"
            >
              <span>Explore ₹0 notes</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {myFreeItems.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-[#E5E7EB] dark:border-[#232933]">
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
            Your active donations ({myFreeItems.length})
          </h3>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933] border-y border-[#E5E7EB] dark:border-[#232933]">
            {myFreeItems.map(item => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="min-w-0">
                  <h4 className="font-medium text-[#0F172A] dark:text-[#F3F4F6] truncate">{item.title}</h4>
                  <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                    {item.status === 'available' ? 'Available for pickup' : 'Handed over'}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.status === 'available' && (
                    <button
                      type="button"
                      onClick={() => handleMarkClaimed(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12 text-[#0F766E] dark:text-[#2DD4BF] text-xs font-semibold cursor-pointer"
                    >
                      <Check size={13} weight="bold" />
                      <span>Given</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="h-8 w-8 rounded-full inline-flex items-center justify-center text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                    title="Delete"
                  >
                    <Trash size={15} weight="duotone" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
