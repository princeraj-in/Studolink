import React from 'react';
import { motion } from 'motion/react';
import {
  Building2, Users, ShoppingBag, Clock, CheckCircle2,
  XCircle, ArrowUpRight, AlertTriangle, MapPin, Shield,
  Activity, Megaphone
} from 'lucide-react';
import { Listing, UserProfile, MarketplaceItem } from '../../types';
import { AdminTab } from './AdminSidebar';

interface AdminOverviewTabProps {
  listings: Listing[];
  users: UserProfile[];
  marketplaceItems: MarketplaceItem[];
  onNavigateTab: (tab: AdminTab) => void;
  onInspectListing: (listing: Listing) => void;
  onApproveListing: (id: string) => void;
  onRejectListing: (id: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  listings,
  users,
  marketplaceItems,
  onNavigateTab,
  onInspectListing,
  onApproveListing,
  onRejectListing,
}) => {
  const pendingListings = listings.filter(l => l.status === 'pending');
  const approvedListings = listings.filter(l => l.status === 'approved');
  const contributors = users.filter(u => u.role === 'contributor');

  // Group by city
  const cityCount = listings.reduce((acc, l) => {
    if (l.city) {
      acc[l.city] = (acc[l.city] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">

      {/* Pending Attention Banner */}
      {pendingListings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 sm:p-5 rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6] tabular-nums">
                {pendingListings.length} listing{pendingListings.length === 1 ? '' : 's'} awaiting review
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#9CA3AF] mt-0.5">
                New PG, mess, and library submissions need admin verification before going live.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('listings')}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Review Queue →
          </button>
        </motion.div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Total Directory Listings */}
        <button
          type="button"
          onClick={() => onNavigateTab('listings')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors group"
        >
          <div className="flex items-center justify-between mb-3">
            <Building2 className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
              {approvedListings.length} verified
            </span>
          </div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">Total Listings</p>
          <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-1 tabular-nums">
            {listings.length}
          </p>
        </button>

        {/* Pending Queue */}
        <button
          type="button"
          onClick={() => onNavigateTab('listings')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors group"
        >
          <div className="flex items-center justify-between mb-3">
            <Clock className={`w-4.5 h-4.5 ${pendingListings.length > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-[#64748B] dark:text-[#9CA3AF]'}`} />
            <span className={`text-xs font-medium ${pendingListings.length > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-[#64748B] dark:text-[#9CA3AF]'}`}>
              {pendingListings.length > 0 ? 'Action needed' : 'All clear'}
            </span>
          </div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">Pending Approvals</p>
          <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-1 tabular-nums">
            {pendingListings.length}
          </p>
        </button>

        {/* Registered Users */}
        <button
          type="button"
          onClick={() => onNavigateTab('users')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors group"
        >
          <div className="flex items-center justify-between mb-3">
            <Users className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
              {contributors.length} providers
            </span>
          </div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">Registered Users</p>
          <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-1 tabular-nums">
            {users.length}
          </p>
        </button>

        {/* Marketplace Catalog */}
        <button
          type="button"
          onClick={() => onNavigateTab('marketplace')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors group"
        >
          <div className="flex items-center justify-between mb-3">
            <ShoppingBag className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">
              Active store
            </span>
          </div>
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">Marketplace Items</p>
          <p className="font-display text-3xl font-bold text-[#0F172A] dark:text-[#F3F4F6] mt-1 tabular-nums">
            {marketplaceItems.length}
          </p>
        </button>

      </div>

      {/* Two Column Grid: Pending Queue + Hub Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Pending Moderation Queue */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                Pending Queue
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('listings')}
              className="text-xs text-[#0F766E] dark:text-[#2DD4BF] hover:underline flex items-center gap-1 font-medium tabular-nums"
            >
              View all ({listings.length}) <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#232933]">
            {pendingListings.slice(0, 4).map((listing) => (
              <div
                key={listing.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div
                  className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                  onClick={() => onInspectListing(listing)}
                >
                  <div className="w-11 h-11 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-hidden shrink-0 flex items-center justify-center">
                    {listing.images && listing.images.length > 0 ? (
                      <img src={listing.images[0]} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Building2 className="w-5 h-5 text-[#64748B] dark:text-[#6B7280]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                      {listing.title}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5 tabular-nums">
                      {listing.category} · {listing.city} · ₹{listing.price.toLocaleString('en-IN')}/mo
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#6B7280] mt-0.5">
                      By {listing.authorName} ({listing.contact})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onInspectListing(listing)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-medium transition-colors"
                  >
                    Inspect
                  </button>
                  <button
                    onClick={() => onApproveListing(listing.id)}
                    className="p-1.5 rounded-lg text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/10 dark:hover:bg-[#2DD4BF]/10 transition-colors"
                    title="Approve Listing"
                  >
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </button>
                  <button
                    onClick={() => onRejectListing(listing.id)}
                    className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    title="Reject Listing"
                  >
                    <XCircle className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>
            ))}

            {pendingListings.length === 0 && (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#0F766E] dark:text-[#2DD4BF] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                  Moderation queue is clear
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
                  All submitted listings have been reviewed.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Distribution & Quick Actions */}
        <div className="lg:col-span-5 space-y-6">

          {/* Hub Breakdown */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                  Hub Coverage
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab('hubs')}
                className="text-xs text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-medium"
              >
                View all
              </button>
            </div>

            <div className="space-y-3">
              {Object.entries(cityCount).slice(0, 5).map(([city, countVal]) => {
                const count = Number(countVal) || 0;
                const percent = Math.min(100, Math.round((count / (listings.length || 1)) * 100));
                return (
                  <div key={city} className="space-y-1.5">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span className="font-medium text-[#0F172A] dark:text-[#F3F4F6]">{city}</span>
                      <span className="text-[#64748B] dark:text-[#9CA3AF]">{count} ({percent}%)</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] overflow-hidden">
                      <div
                        className="h-full bg-[#0F766E] dark:bg-[#2DD4BF] rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {Object.keys(cityCount).length === 0 && (
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] py-4 text-center">
                  No city data available yet
                </p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#9CA3AF]">
              Quick Actions
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigateTab('broadcast')}
                className="p-3.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#232933] text-left transition-colors"
              >
                <Megaphone className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] mb-2" />
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Broadcast</p>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Push top banner</p>
              </button>

              <button
                onClick={() => onNavigateTab('users')}
                className="p-3.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#232933] text-left transition-colors"
              >
                <Shield className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] mb-2" />
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Roles & Access</p>
                <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] mt-0.5">Manage permissions</p>
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
