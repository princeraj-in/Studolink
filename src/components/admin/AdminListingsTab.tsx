import React, { useState } from 'react';
import {
  Building2, Search, CheckCircle2, XCircle,
  Star, Edit, Trash2, Eye, CheckSquare, Square, ShieldCheck, Clock, Plus
} from 'lucide-react';
import { Listing } from '../../types';
import { CATEGORIES, STATE_CITIES } from '../../lib/constants';
import { VerifiedPGBadge } from '../common/TrustBadge';

interface AdminListingsTabProps {
  listings: Listing[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onToggleFeatured: (id: string, current: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  onInspect: (listing: Listing) => void;
  onCreateNew: () => void;
  onApprovePGVerification?: (id: string) => void;
  onRejectPGVerification?: (id: string) => void;
}

export const AdminListingsTab: React.FC<AdminListingsTabProps> = ({
  listings,
  onApprove,
  onReject,
  onToggleFeatured,
  onDelete,
  onEdit,
  onInspect,
  onCreateNew,
  onApprovePGVerification,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'pg_pending' | 'pg_verified'>('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const cityOptions = Object.entries(STATE_CITIES).flatMap(([_, cities]) => cities);

  const pgPendingCount = listings.filter(l => l.pgVerificationStatus === 'pending').length;
  const pgVerifiedCount = listings.filter(l => l.isVerifiedPG).length;

  const filtered = listings.filter((item) => {
    let matchesStatus = true;
    if (statusFilter === 'pg_pending') {
      matchesStatus = item.pgVerificationStatus === 'pending';
    } else if (statusFilter === 'pg_verified') {
      matchesStatus = !!item.isVerifiedPG;
    } else if (statusFilter !== 'all') {
      matchesStatus = item.status === statusFilter;
    }

    const matchesCat = categoryFilter === '' || item.category === categoryFilter;
    const matchesCity = cityFilter === '' || item.city?.toLowerCase() === cityFilter.toLowerCase();
    const query = search.toLowerCase();
    const matchesSearch = search === '' ||
      item.title?.toLowerCase().includes(query) ||
      item.authorName?.toLowerCase().includes(query) ||
      item.contact?.includes(query) ||
      item.city?.toLowerCase().includes(query);

    return matchesStatus && matchesCat && matchesCity && matchesSearch;
  });

  const pendingCount = listings.filter(l => l.status === 'pending').length;
  const approvedCount = listings.filter(l => l.status === 'approved').length;
  const rejectedCount = listings.filter(l => l.status === 'rejected').length;

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map(f => f.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = () => {
    selectedIds.forEach(id => onApprove(id));
    setSelectedIds([]);
  };

  const handleBulkReject = () => {
    selectedIds.forEach(id => onReject(id));
    setSelectedIds([]);
  };

  const tabClass = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
      active
        ? 'bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] shadow-xs font-semibold'
        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
    }`;

  return (
    <div className="space-y-5">

      {/* Top Controls Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">

        {/* Segmented Status Filters */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-x-auto custom-scrollbar">
          <button onClick={() => setStatusFilter('all')} className={tabClass(statusFilter === 'all')}>
            All ({listings.length})
          </button>
          <button onClick={() => setStatusFilter('pending')} className={tabClass(statusFilter === 'pending')}>
            <span>Pending</span>
            {pendingCount > 0 && (
              <span className="text-amber-700 dark:text-amber-400 font-semibold">({pendingCount})</span>
            )}
          </button>
          <button onClick={() => setStatusFilter('approved')} className={tabClass(statusFilter === 'approved')}>
            Approved ({approvedCount})
          </button>
          <button onClick={() => setStatusFilter('rejected')} className={tabClass(statusFilter === 'rejected')}>
            Rejected ({rejectedCount})
          </button>
          <button onClick={() => setStatusFilter('pg_pending')} className={tabClass(statusFilter === 'pg_pending')}>
            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>PG Review ({pgPendingCount})</span>
          </button>
          <button onClick={() => setStatusFilter('pg_verified')} className={tabClass(statusFilter === 'pg_verified')}>
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Verified ({pgVerifiedCount})</span>
          </button>
        </div>

        {/* Action Button */}
        <button
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors whitespace-nowrap self-end lg:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Listing</span>
        </button>

      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, owner, phone, city..."
            className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
        >
          <option value="">All Categories ({CATEGORIES.length})</option>
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
        >
          <option value="">All Student Hubs</option>
          {cityOptions.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="px-4 py-2.5 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 border border-[#0F766E]/25 dark:border-[#2DD4BF]/25 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkApprove}
              className="px-3 py-1.5 rounded-md bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] text-xs font-semibold"
            >
              Approve Selected
            </button>
            <button
              onClick={handleBulkReject}
              className="px-3 py-1.5 rounded-md bg-rose-600 text-white text-xs font-semibold"
            >
              Reject Selected
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="text-xs text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] px-2 py-1"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Listings Table View */}
      <div className="rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] dark:bg-[#1C222D] border-b border-[#E5E7EB] dark:border-[#232933] text-[#64748B] dark:text-[#9CA3AF] text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4 w-10">
                  <button onClick={toggleSelectAll} className="hover:text-[#0F172A] dark:hover:text-[#F3F4F6]">
                    {selectedIds.length === filtered.length && filtered.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-4">Property / Service</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">City & Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#232933] text-xs">
              {filtered.map((listing) => {
                const isSelected = selectedIds.includes(listing.id);

                return (
                  <tr
                    key={listing.id}
                    className={`hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D]/60 transition-colors ${
                      isSelected ? 'bg-[#0F766E]/5 dark:bg-[#2DD4BF]/5' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <button onClick={() => toggleSelectOne(listing.id)} className="text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]">
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-11 h-11 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-hidden shrink-0 cursor-pointer flex items-center justify-center"
                          onClick={() => onInspect(listing)}
                        >
                          {listing.images && listing.images.length > 0 ? (
                            <img src={listing.images[0]} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <Building2 className="w-5 h-5 text-[#64748B] dark:text-[#6B7280]" />
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs sm:max-w-sm">
                          <p
                            className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate cursor-pointer hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors text-sm"
                            onClick={() => onInspect(listing)}
                          >
                            {listing.title}
                          </p>
                          <p className="text-[#64748B] dark:text-[#9CA3AF] text-[11px] truncate mt-0.5">
                            {listing.authorName} · {listing.contact}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[#475569] dark:text-[#D1D5DB] font-medium">
                      {listing.category}
                    </td>

                    <td className="py-3.5 px-4 tabular-nums">
                      <div className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                        ₹{listing.price.toLocaleString('en-IN')}
                        <span className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] font-normal">/mo</span>
                      </div>
                      <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">{listing.city}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`text-[11px] font-semibold capitalize ${
                            listing.status === 'approved'
                              ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                              : listing.status === 'rejected'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {listing.status}
                        </span>

                        {listing.isVerifiedPG ? (
                          <VerifiedPGBadge size="sm" />
                        ) : listing.pgVerificationStatus === 'pending' ? (
                          <button
                            type="button"
                            onClick={() => onInspect(listing)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                            title="Inspect PG verification documents"
                          >
                            <Clock className="w-3 h-3" /> PG Review
                          </button>
                        ) : null}

                        {listing.featured && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] dark:text-[#9CA3AF]">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {onApprovePGVerification && listing.pgVerificationStatus === 'pending' && (
                          <button
                            onClick={() => onApprovePGVerification(listing.id)}
                            className="p-1.5 rounded-lg text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/10 dark:hover:bg-[#2DD4BF]/10 transition-colors"
                            title="Approve Verified PG Badge"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => onInspect(listing)}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
                          title="Inspect Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {listing.status !== 'approved' && (
                          <button
                            onClick={() => onApprove(listing.id)}
                            className="p-1.5 rounded-lg text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/10 dark:hover:bg-[#2DD4BF]/10 transition-colors"
                            title="Approve Listing"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}

                        {listing.status !== 'rejected' && (
                          <button
                            onClick={() => onReject(listing.id)}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                            title="Reject Listing"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => onToggleFeatured(listing.id, listing.featured)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            listing.featured
                              ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                              : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-amber-500 hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
                          }`}
                          title={listing.featured ? 'Remove from Featured' : 'Mark as Featured'}
                        >
                          <Star className={`w-4 h-4 ${listing.featured ? 'fill-current' : ''}`} />
                        </button>

                        <button
                          onClick={() => onEdit(listing.id)}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
                          title="Edit Listing"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onDelete(listing.id)}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Building2 className="w-8 h-8 mx-auto mb-2 text-[#64748B] dark:text-[#6B7280]" />
                    <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm">
                      No listings found
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
                      Try resetting the status, category, or search filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
