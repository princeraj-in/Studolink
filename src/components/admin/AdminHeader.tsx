import React from 'react';
import {
  Building2, Search, LogOut, RefreshCw, PlusCircle,
  AlertTriangle, Eye, ArrowUpRight, X
} from 'lucide-react';
import { UserProfile } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ThemeToggle } from '../common/ThemeToggle';

interface AdminHeaderProps {
  userProfile: UserProfile | null;
  pendingCount: number;
  totalListings: number;
  totalUsers: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onRefresh: () => void;
  onSwitchToStudentView: () => void;
  onOpenCreateListing: () => void;
  onLogout: () => void;
  loading: boolean;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  userProfile,
  pendingCount,
  totalListings,
  totalUsers,
  searchQuery,
  onSearchChange,
  onRefresh,
  onSwitchToStudentView,
  onOpenCreateListing,
  onLogout,
  loading,
}) => {
  const { isAdmin } = useAuth();
  const isSuper = isAdmin;

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#151921] border-b border-[#E5E7EB] dark:border-[#232933] px-4 sm:px-6 lg:px-8 py-3 transition-colors">
      <div className="flex items-center justify-between gap-4 max-w-[1920px] mx-auto">

        {/* Brand & Console Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#0F766E] dark:bg-[#2DD4BF] flex items-center justify-center shrink-0">
            <Building2 className="w-4.5 h-4.5 text-white dark:text-[#0E1116]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] tracking-tight">
                Studolink
              </span>
              <span className="text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-wider">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
              <span>{totalListings} listings</span>
              <span aria-hidden="true">·</span>
              <span>{totalUsers} users</span>
            </div>
          </div>
        </div>

        {/* Global Quick Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full flex items-center bg-[#F1F5F9] dark:bg-[#1C222D] border border-transparent focus-within:border-[#0F766E] dark:focus-within:border-[#2DD4BF] focus-within:bg-white dark:focus-within:bg-[#151921] rounded-lg px-3 py-2 transition-colors">
            <Search className="w-4 h-4 text-[#64748B] dark:text-[#9CA3AF] shrink-0 mr-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search listings, users, marketplace..."
              className="w-full bg-transparent text-sm text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] p-0.5 rounded ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Actions & Profile Suite */}
        <div className="flex items-center gap-2 shrink-0">

          {/* Pending Approvals Indicator */}
          {pendingCount > 0 && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-medium tabular-nums">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{pendingCount} pending</span>
            </div>
          )}

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Quick Refresh */}
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Refresh database records"
            className="p-2 rounded-lg bg-white dark:bg-[#1C222D] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#323B49] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#0F766E] dark:text-[#2DD4BF]' : ''}`} />
          </button>

          {/* Create Listing Shortcut */}
          <button
            onClick={onOpenCreateListing}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Listing</span>
          </button>

          {/* Switch to Student Portal Preview Mode */}
          <button
            onClick={onSwitchToStudentView}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-[#1C222D] hover:bg-[#F1F5F9] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs font-medium transition-colors"
            title="Preview how students experience the app"
          >
            <Eye className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span className="hidden sm:inline">Student View</span>
            <ArrowUpRight className="w-3 h-3 text-[#64748B] dark:text-[#9CA3AF]" />
          </button>

          {/* Admin Profile & Logout */}
          <div className="flex items-center gap-2 pl-2 ml-1 border-l border-[#E5E7EB] dark:border-[#232933]">
            <div className="w-8 h-8 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] flex items-center justify-center text-[#0F766E] dark:text-[#2DD4BF] font-bold text-xs shrink-0">
              {userProfile?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="hidden xl:block text-left leading-tight mr-1">
              <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate max-w-[120px]">
                {userProfile?.name || 'Administrator'}
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                {isSuper ? 'Super Admin' : 'Admin'}
              </p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-white dark:bg-[#1C222D] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[#475569] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 border border-[#E5E7EB] hover:border-rose-200 dark:border-[#323B49] dark:hover:border-rose-900/50 transition-colors text-xs font-medium cursor-pointer"
              title="Sign out of Admin Console"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
