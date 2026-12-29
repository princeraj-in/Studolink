import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MarketplaceItem, MarketplacePrivateContact } from '../../types';
import {
  X, MapPin, Phone, MessageCircle, ShieldAlert, CheckCircle,
  Trash2, Calendar, Share2, Check, MessageSquareText, Loader2, ShieldCheck, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { APP_CONFIG } from '../../lib/appConfig';
import { getOrCreateConversation } from '../../lib/chatService';
import { getMarketplaceContactDetails } from '../../lib/marketplaceService';
import { MEDIA_ASSETS } from '../../lib/mediaAssets';
import { toast } from 'sonner';
import { formatWhatsAppUrl } from '../../lib/utils';

interface MarketplaceDetailModalProps {
  item: MarketplaceItem | null;
  onClose: () => void;
  onItemUpdated?: (updatedItem: MarketplaceItem) => void;
  onItemDeleted?: (itemId: string) => void;
}

export const MarketplaceDetailModal: React.FC<MarketplaceDetailModalProps> = ({
  item,
  onClose,
  onItemUpdated,
  onItemDeleted
}) => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const [contact, setContact] = useState<MarketplacePrivateContact | null>(null);
  const [loadingContact, setLoadingContact] = useState(false);

  useEffect(() => {
    if (!item || !currentUser) return;
    let isMounted = true;

    const loadContact = async () => {
      setLoadingContact(true);
      try {
        const data = await getMarketplaceContactDetails(item.id, item.sellerId);
        if (isMounted && data) {
          setContact(data);
        }
      } catch (err) {
        console.warn('Could not load protected seller contact:', err);
      } finally {
        if (isMounted) setLoadingContact(false);
      }
    };

    loadContact();
    return () => {
      isMounted = false;
    };
  }, [item, currentUser]);

  if (!item) return null;

  const isOwner = currentUser?.uid === item.sellerId || userProfile?.role === 'admin';
  const discountPercent =
    item.originalPrice && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : null;

  const phone = contact?.sellerPhone || item.sellerPhone;
  const whatsapp = contact?.whatsappNumber || contact?.sellerPhone || item.whatsappNumber || item.sellerPhone;
  const allowWhatsApp =
    item.allowWhatsApp !== false && (item.contactPreference === 'phone_whatsapp' || !!item.whatsappNumber);
  const allowDirectCall =
    item.allowDirectCall !== false && (item.contactPreference === 'phone_whatsapp' || !!item.sellerPhone);

  const handleWhatsApp = () => {
    if (!currentUser) {
      toast.info('Please sign in to contact the seller directly.');
      onClose();
      navigate('/login');
      return;
    }
    if (!whatsapp) {
      toast.info('Seller has enabled In-App Chat. Please send a message below!');
      return;
    }
    const itemUrl = APP_CONFIG.getMarketplaceUrl(item.id);
    const text = `Hi ${item.sellerName}, maine Studolink Student Marketplace (${itemUrl}) par aapka item "${item.title}" dekha. Kya ye abhi available hai?`;
    window.open(formatWhatsAppUrl(whatsapp, text), '_blank', 'noopener,noreferrer');
  };

  const handleShare = () => {
    const itemUrl = APP_CONFIG.getMarketplaceUrl(item.id);
    const shareText = `Check out "${item.title}" (₹${item.price.toLocaleString('en-IN')}) on Studolink Student Marketplace: ${itemUrl}`;

    if (navigator.share) {
      navigator
        .share({
          title: `${item.title} - Studolink Marketplace`,
          text: shareText,
          url: itemUrl
        })
        .catch(() => {
          navigator.clipboard.writeText(itemUrl);
          setCopiedShare(true);
          setTimeout(() => setCopiedShare(false), 2000);
        });
    } else {
      navigator.clipboard.writeText(itemUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleCall = () => {
    if (!currentUser) {
      toast.info('Please sign in to call the seller.');
      onClose();
      navigate('/login');
      return;
    }
    if (!phone) {
      toast.info('Seller has chosen In-App Chat for privacy. Please send a chat message!');
      return;
    }
    window.location.href = `tel:${phone}`;
  };

  const handleStartChat = async () => {
    if (!item) return;
    if (!currentUser) {
      toast.info('Please login to chat with seller');
      onClose();
      navigate('/login');
      return;
    }
    if (currentUser.uid === item.sellerId) {
      toast.info('This is your own marketplace item!');
      return;
    }

    setStartingChat(true);
    try {
      const convId = await getOrCreateConversation(
        currentUser,
        userProfile,
        {
          uid: item.sellerId,
          name: item.sellerName,
          role: 'user'
        },
        {
          id: item.id,
          title: item.title,
          price: item.price,
          category: item.category,
          image: item.images?.[0] || '',
          city: item.city
        }
      );
      onClose();
      navigate(`/messages/${convId}`);
    } catch (e: any) {
      console.error('Chat error:', e);
      toast.error('Could not start chat');
    } finally {
      setStartingChat(false);
    }
  };

  const handleToggleSold = async () => {
    if (!item.id || item.id.startsWith('m-')) {
      const updated: MarketplaceItem = {
        ...item,
        status: item.status === 'available' ? 'sold' : 'available'
      };
      onItemUpdated?.(updated);
      return;
    }

    try {
      setIsUpdating(true);
      const newStatus = item.status === 'available' ? 'sold' : 'available';
      await updateDoc(doc(db, 'marketplace_items', item.id), {
        status: newStatus
      });
      onItemUpdated?.({ ...item, status: newStatus });
    } catch (err) {
      console.error('Failed to update item status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!item.id || item.id.startsWith('m-')) {
      onItemDeleted?.(item.id);
      onClose();
      return;
    }

    try {
      setIsUpdating(true);
      await deleteDoc(doc(db, 'marketplace_items', item.id));
      onItemDeleted?.(item.id);
      onClose();
    } catch (err) {
      console.error('Failed to delete item:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const images =
    item.images && item.images.length > 0 ? item.images : [MEDIA_ASSETS.marketplaceEssentials];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0F172A]/60 dark:bg-black/75 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-3xl my-auto z-10 bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-2xl rounded-2xl overflow-hidden"
        >
          <button
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-3.5 right-3.5 z-20 p-2 rounded-lg bg-[#0F172A]/75 text-white hover:bg-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="max-h-[86vh] overflow-y-auto">
            <div className="relative aspect-[16/9] w-full bg-[#F1F5F9] dark:bg-[#1C222D]">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              {item.status === 'sold' && (
                <div className="absolute inset-0 bg-[#0F172A]/50 flex items-center justify-center">
                  <span className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-sm font-bold uppercase tracking-wider">
                    Sold Out
                  </span>
                </div>
              )}

              {images.length > 1 && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-12 w-16 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-[#0F766E] dark:border-[#2DD4BF]'
                          : 'border-white/60 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#232933]">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] mb-1.5">
                    <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-wider">
                      {item.category}
                    </span>
                    <span>·</span>
                    <span>{item.condition}</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3F4F6] leading-tight">
                    {item.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#475569] dark:text-[#9CA3AF]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                      {item.city}
                      {item.area ? `, ${item.area}` : ''}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                    {item.price === 0 ? (
                      <span className="text-[#0F766E] dark:text-[#2DD4BF]">Free</span>
                    ) : (
                      `₹${item.price.toLocaleString('en-IN')}`
                    )}
                  </div>
                  {item.originalPrice && item.originalPrice > item.price && (
                    <div className="flex items-center sm:justify-end gap-2 text-xs mt-0.5 tabular-nums">
                      <span className="text-[#64748B] dark:text-[#9CA3AF] line-through">
                        MRP ₹{item.originalPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        {discountPercent}% off
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase text-[#64748B] dark:text-[#9CA3AF] tracking-wider mb-2">
                  Description
                </h4>
                <p className="text-[#475569] dark:text-[#9CA3AF] text-sm leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider">
                        Seller Details
                      </span>
                      {item.contactPreference === 'in_app_chat' && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Chat protected
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center font-bold text-base shrink-0">
                        {item.sellerName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm truncate">
                          {item.sellerName}
                        </h4>
                        <span className="text-xs text-[#0F766E] dark:text-[#2DD4BF] flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Verified student
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#E5E7EB] dark:border-[#232933]">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleStartChat}
                        disabled={item.status === 'sold' || startingChat}
                        className="py-2.5 px-3 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {startingChat ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <MessageSquareText className="w-3.5 h-3.5" />
                        )}
                        <span>In-App Chat</span>
                      </button>

                      <button
                        onClick={handleShare}
                        className="py-2.5 px-3 rounded-lg bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedShare ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-[#64748B] dark:text-[#9CA3AF]" />
                            <span>Share</span>
                          </>
                        )}
                      </button>

                      {allowWhatsApp && (
                        <button
                          onClick={handleWhatsApp}
                          disabled={item.status === 'sold' || loadingContact}
                          className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </button>
                      )}

                      {allowDirectCall && (
                        <button
                          onClick={handleCall}
                          disabled={item.status === 'sold' || loadingContact}
                          className="py-2.5 px-3 rounded-lg bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#323B49] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                          <span>Call</span>
                        </button>
                      )}
                    </div>

                    {!currentUser && (allowWhatsApp || allowDirectCall) && (
                      <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] flex items-center gap-1">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>Sign in to access direct call or WhatsApp.</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                  <div className="flex items-center gap-2 mb-2 font-semibold text-xs uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Safety Tips</span>
                  </div>
                  <ul className="text-xs space-y-1.5 text-[#475569] dark:text-[#9CA3AF] list-disc list-inside leading-relaxed">
                    <li>Meet in daylight near hostel or coaching reception.</li>
                    <li>Inspect books or appliances thoroughly before paying.</li>
                    <li>Never send UPI advance money without physical check.</li>
                  </ul>
                </div>
              </div>

              {isOwner && (
                <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#232933] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleToggleSold}
                    disabled={isUpdating}
                    className="px-4 py-2 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#323B49] text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] transition-colors cursor-pointer"
                  >
                    {item.status === 'available' ? 'Mark as Sold' : 'Mark as Available'}
                  </button>

                  {deleteConfirm ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-600 dark:text-red-400 font-medium">Delete this listing?</span>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isUpdating}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(false)}
                        className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] text-xs text-[#475569] dark:text-[#9CA3AF] font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(true)}
                      className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Post</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
