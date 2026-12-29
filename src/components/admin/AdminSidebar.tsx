import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, ShoppingBag, MapPin,
  Megaphone, History, ChevronRight, ShieldCheck,
  ChevronLeft, ExternalLink, LogOut
} from 'lucide-react';

export type AdminTab =
  | 'overview'
  | 'listings'
  | 'users'
  | 'marketplace'
  | 'hubs'
  | 'broadcast'
  | 'audit';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingCount: number;
  totalListingsCount: number;
  totalUsersCount: number;
  totalMarketplaceCount: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onLogout?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  pendingCount,
  totalListingsCount,
  totalUsersCount,
  totalMarketplaceCount,
  isCollapsed,
  onToggleCollapse,
  onLogout,
}) => {
  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
    isAlert?: boolean;
    description: string;
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      description: 'Platform metrics & queue',
    },
    {
      id: 'listings',
      label: 'Listings',
      icon: Building2,
      badge: pendingCount > 0 ? pendingCount : totalListingsCount,
      isAlert: pendingCount > 0,
      description: 'PGs, Mess & Libraries',
    },
    {
      id: 'users',
      label: 'Users & Roles',
      icon: Users,
      badge: totalUsersCount,
      description: 'RBAC, ID checks & bans',
    },
    {
      id: 'marketplace',
      label: 'Marketplace',
      icon: ShoppingBag,
      badge: totalMarketplaceCount,
      description: 'Books, cycles & room goods',
    },
    {
      id: 'hubs',
      label: 'Student Hubs',
      icon: MapPin,
      badge: 8,
      description: 'Kota, Patna, Delhi, Sikar...',
    },
    {
      id: 'broadcast',
      label: 'Broadcasts',
      icon: Megaphone,
      description: 'Announcement banners',
    },
    {
      id: 'audit',
      label: 'Audit Log',
      icon: History,
      description: 'Moderation history',
    },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col bg-white dark:bg-[#151921] border-r border-[#E5E7EB] dark:border-[#232933] transition-all duration-200 shrink-0 ${
        isCollapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {/* Sidebar Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#232933]">
        {!isCollapsed && (
          <span className="text-[11px] font-semibold tracking-wider uppercase text-[#64748B] dark:text-[#6B7280]">
            Navigation
          </span>
        )}
        <button
          onClick={onToggleCollapse}
          className={`p-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232933] text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] transition-colors ${
            isCollapsed ? 'mx-auto' : ''
          }`}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left ${
                isActive
                  ? 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]'
                  : 'text-[#475569] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]'
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />

              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm truncate ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                          item.isAlert
                            ? 'text-amber-700 dark:text-amber-400'
                            : isActive
                            ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                            : 'text-[#64748B] dark:text-[#6B7280]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      {!isCollapsed && (
        <div className="p-3.5 mx-3 mb-2 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Firestore Sync</span>
          </div>
          <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
            Approvals, roles, and moderation actions apply immediately.
          </p>
          <Link
            to="/legal?from=admin"
            className="mt-2 text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
          >
            <span>Compliance & Legal</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Logout Action */}
      {onLogout && (
        <div className="p-3 border-t border-[#E5E7EB] dark:border-[#232933] mt-auto">
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#475569] dark:text-[#9CA3AF] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-sm font-medium cursor-pointer ${
              isCollapsed ? 'justify-center px-0' : ''
            }`}
            title="Sign out of Admin Console"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Log Out</span>}
          </button>
        </div>
      )}
    </aside>
  );
};
