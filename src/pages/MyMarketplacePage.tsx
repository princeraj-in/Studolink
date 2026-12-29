import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MarketplaceItem } from '../types';
import { ShoppingBag, PlusCircle, MapPin, Trash2, CheckCircle, ArrowRight } from 'lucide-react';
import { PersonalPageHeader } from '../components/layout/PersonalPageHeader';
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-20 md:pb-12">
        <PersonalPageHeader
          title="My Marketplace Ads"
          subtitle="Manage items you are selling to fellow students (books, cycle, cooler, notes)"
          badge={`${items.length} Active`}
          icon={ShoppingBag}
          exitUrl="/profile"
          backLabel="Profile"
          rightAction={
            <Link
              to="/sell-item"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Sell Item</span>
            </Link>
          }
        />

        <div className="mt-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl h-28 animate-pulse bg-[#E5E7EB]/60 dark:bg-[#1C222D]" />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] shrink-0">
                      {item.images && item.images.length > 0 ? (
                        <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                          <ShoppingBag className="w-7 h-7" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-medium mb-1">
                        <span className="text-[#64748B] dark:text-[#9CA3AF]">{item.category}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className={item.status === 'available' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[#64748B] dark:text-[#6B7280] font-semibold'}>
                          {item.status === 'available' ? 'Available' : 'Sold Out'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] truncate max-w-sm sm:max-w-md">
                        {item.title}
                      </h3>
                      <p className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-0.5 tabular-nums">
                        ₹{item.price.toLocaleString('en-IN')}
                        {item.originalPrice && (
                          <span className="text-xs text-[#64748B] dark:text-[#6B7280] line-through font-normal ml-2">
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.city}{item.area ? ` · ${item.area}` : ''}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E5E7EB] dark:border-[#232933] shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer border ${
                        item.status === 'available'
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30'
                          : 'bg-[#F8F9FB] hover:bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1] dark:bg-[#1C222D] dark:hover:bg-[#232933] dark:text-[#F3F4F6] dark:border-[#323B49]'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{item.status === 'available' ? 'Mark Sold' : 'Mark Available'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 transition-colors cursor-pointer"
                      title="Delete listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <Link
                      to="/marketplace"
                      className="p-2 rounded-lg bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#232933] transition-colors"
                      title="View in Marketplace"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center max-w-lg mx-auto bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5">No Active Marketplace Ads</h3>
              <p className="text-[#475569] dark:text-[#9CA3AF] text-sm mb-6 leading-relaxed">
                Have study material, cooler, table, or mattress? Sell directly to fellow students with zero commission.
              </p>
              <Link
                to="/sell-item"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post Item for Free</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
