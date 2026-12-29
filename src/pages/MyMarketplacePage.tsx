import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MarketplaceItem } from '../types';
import {
  Storefront,
  Plus,
  MapPin,
  Trash,
  CheckCircle,
  ArrowRight,
  ArrowCounterClockwise,
} from '@phosphor-icons/react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
import { FadeImage } from '../components/ui/MotionPrimitives';
import { toast } from 'sonner';

export default function MyMarketplacePage() {
  const { currentUser } = useAuth();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, 'marketplace_items'), where('sellerId', '==', currentUser.uid));
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as MarketplaceItem));
        data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setItems(data);
      } catch (err) {
        console.error('Error fetching marketplace items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [currentUser]);

  const toggleStatus = async (item: MarketplaceItem) => {
    const newStatus = item.status === 'available' ? 'sold' : 'available';
    try {
      await updateDoc(doc(db, 'marketplace_items', item.id), { status: newStatus });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: newStatus } : i)));
      toast.success(newStatus === 'sold' ? 'Item marked as Sold!' : 'Item marked as Available!');
    } catch (err) {
      console.error('Failed to update status:', err);
      toast.error('Failed to update item status');
    }
  };

  const deleteItem = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing from the marketplace?')) return;
    try {
      await deleteDoc(doc(db, 'marketplace_items', itemId));
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      toast.success('Listing deleted successfully');
    } catch (err) {
      console.error('Failed to delete item:', err);
      toast.error('Failed to delete item');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-24 md:pb-14">
        <PersonalPageHeader
          title="My Marketplace Ads"
          subtitle="Books, cycles, coolers & study gear you're selling to students"
          badge={`${items.length} Total`}
          icon={Storefront}
          exitUrl="/profile"
          backLabel="Profile"
          rightAction={
            <Link
              to="/sell-item"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" weight="bold" />
              <span className="hidden sm:inline">Sell item</span>
            </Link>
          }
        />

        <div className="mt-8">
          {loading ? (
            <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933]">
              {[1, 2, 3].map((i) => (
                <div key={i} className="py-5 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl animate-pulse bg-[#EAECEF] dark:bg-[#1C222D] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                    <div className="h-5 w-48 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                    <div className="h-4 w-32 rounded-full animate-pulse bg-[#EAECEF] dark:bg-[#1C222D]" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="border-t border-[#E5E7EB] dark:border-[#232933] divide-y divide-[#E5E7EB] dark:divide-[#232933]">
              {items.map((item) => {
                const isSold = item.status === 'sold';
                return (
                  <div
                    key={item.id}
                    className="py-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between transition-opacity"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#EAECEF] dark:bg-[#1C222D] shrink-0">
                        {item.images && item.images.length > 0 ? (
                          <FadeImage
                            src={item.images[0]}
                            alt={item.title}
                            className={`w-full h-full object-cover ${isSold ? 'opacity-50 grayscale' : ''}`}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                            <Storefront className="w-7 h-7" weight="duotone" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[12px] font-medium mb-0.5">
                          <span className="text-[#64748B] dark:text-[#9CA3AF] capitalize">{item.category}</span>
                          <span className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                          <span
                            className={
                              isSold
                                ? 'text-[#64748B] dark:text-[#6B7280] font-semibold'
                                : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            }
                          >
                            {isSold ? 'Sold Out' : 'Available'}
                          </span>
                        </div>
                        <h3 className={`font-display text-[17px] font-semibold tracking-tight truncate ${isSold ? 'text-[#64748B] dark:text-[#9CA3AF] line-through' : 'text-[#0F172A] dark:text-[#F3F4F6]'}`}>
                          {item.title}
                        </h3>
                        <p className="text-[15px] font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-0.5 tabular-nums">
                          ₹{item.price.toLocaleString('en-IN')}
                          {item.originalPrice && (
                            <span className="text-xs text-[#94A3B8] line-through font-normal ml-2">
                              ₹{item.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" weight="bold" />
                          <span className="truncate">
                            {item.city}
                            {item.area ? ` · ${item.area}` : ''}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleStatus(item)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                          isSold
                            ? 'bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] dark:bg-[#1C222D] dark:hover:bg-[#232933] dark:text-[#F3F4F6]'
                            : 'bg-[#0F766E]/10 hover:bg-[#0F766E]/15 text-[#0F766E] dark:bg-[#2DD4BF]/15 dark:hover:bg-[#2DD4BF]/25 dark:text-[#2DD4BF]'
                        }`}
                      >
                        {isSold ? (
                          <ArrowCounterClockwise className="w-3.5 h-3.5" weight="bold" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5" weight="fill" />
                        )}
                        <span>{isSold ? 'Relist item' : 'Mark sold'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteItem(item.id)}
                        className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-rose-50 dark:bg-[#1C222D] dark:hover:bg-rose-500/15 text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete listing"
                        aria-label="Delete listing"
                      >
                        <Trash className="w-4 h-4" weight="bold" />
                      </button>

                      <Link
                        to="/marketplace"
                        className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] flex items-center justify-center transition-colors"
                        title="View in Marketplace"
                        aria-label="View in Marketplace"
                      >
                        <ArrowRight className="w-4 h-4" weight="bold" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 px-4 text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-5">
                <Storefront className="w-7 h-7" weight="duotone" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] mb-2">
                No active marketplace ads
              </h3>
              <p className="text-[#64748B] dark:text-[#9CA3AF] text-sm mb-7 leading-relaxed">
                Have books, a study table, cooler, or mattress? Sell directly to nearby students with zero commission.
              </p>
              <Link
                to="/sell-item"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
              >
                <Plus className="w-4 h-4" weight="bold" />
                <span>Post item for free</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
