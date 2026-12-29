import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { MarketplaceItem } from '../../types';
import { collection, query, where, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Link } from 'react-router-dom';
import {
  BookOpen, Gift, Heart, ArrowRight, CheckCircle2,
  PlusCircle, Trash2, Check
} from 'lucide-react';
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
    <div className="space-y-4 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#F3F4F6]">
              Free Books & Notes Exchange
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
              Pass extra modules to juniors for ₹0 or claim donated study material.
            </p>
          </div>
        </div>

        <Link
          to="/marketplace?category=FreeStudy"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] border border-[#E5E7EB] dark:border-[#232933] transition-colors shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Browse ₹0 Material</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Donate for ₹0</h3>
                <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">Support juniors in need</span>
              </div>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
              Pass on completed coaching modules, handwritten formula sheets, or PYQ books. Zero listing fee, direct student-to-student handover.
            </p>
          </div>

          <Link
            to="/sell-item?type=free"
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Donate Study Material</span>
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF]">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Claim Free Material</h3>
                <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">100% free student giveaways</span>
              </div>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
              Short on budget for coaching modules? Explore free revision notes, mindmaps, and question banks shared by seniors.
            </p>
          </div>

          <Link
            to="/marketplace?category=FreeStudy"
            className="w-full py-2.5 px-4 rounded-xl bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>Explore ₹0 Notes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {myFreeItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-3">
          <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
            Your Active Donations ({myFreeItems.length})
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {myFreeItems.map(item => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <h4 className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">{item.title}</h4>
                  <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                    {item.status === 'available' ? 'Available' : 'Handed over'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'available' && (
                    <button
                      type="button"
                      onClick={() => handleMarkClaimed(item.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-semibold cursor-pointer hover:bg-[#0F766E]/20 dark:hover:bg-[#2DD4BF]/20"
                    >
                      <Check className="w-3 h-3 inline mr-0.5" />
                      Given
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
