import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingBag, Plus, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserAvatar } from '../common/UserAvatar';

export function BottomNav() {
  const location = useLocation();
  const path = location.pathname;
  const { currentUser, userProfile, isAdmin } = useAuth();

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Search, label: 'Explore', path: '/search' },
    { icon: Plus, label: 'List', path: '/add-listing', isPrimary: true },
    { icon: ShoppingBag, label: 'Market', path: '/marketplace' },
    {
      icon: isAdmin ? ShieldCheck : User,
      label: isAdmin ? 'Admin' : 'Profile',
      path: isAdmin ? '/admin' : '/profile',
      isProfile: !isAdmin && !!currentUser,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 glass-bottom-nav pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {navItems.map((item) => {
          const isActive = path === item.path || (item.path !== '/' && path.startsWith(item.path));
          const Icon = item.icon;

          if (item.isPrimary) {
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 select-none active:scale-95 transition-transform"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] flex items-center justify-center">
                  <Icon className="h-4 w-4 stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => {
                if (item.path === '/admin') {
                  localStorage.setItem('admin_view_mode', 'admin');
                  window.dispatchEvent(new Event('admin_mode_change'));
                }
              }}
              className="relative flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 select-none active:scale-95 transition-transform"
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-[2px] bg-[#0F766E] dark:bg-[#2DD4BF] rounded-b-full" />
              )}
              {item.isProfile ? (
                <UserAvatar
                  photoURL={userProfile?.photoURL || currentUser?.photoURL}
                  name={userProfile?.name || currentUser?.displayName}
                  email={userProfile?.email || currentUser?.email}
                  size="xs"
                />
              ) : (
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive
                      ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                      : 'text-[#64748B] dark:text-[#9CA3AF]'
                  }`}
                />
              )}
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                    : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
