import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, Search, ShoppingBag, Plus, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserAvatar } from '../common/UserAvatar';
import { SPRING_SNAPPY } from '../ui/MotionPrimitives';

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
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 px-3 pb-3 pt-1 pointer-events-none">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto max-w-md rounded-2xl surface-dock shadow-floating px-1.5 py-1.5"
      >
        <div className="grid grid-cols-5 items-center">
          {navItems.map((item) => {
            const isActive = path === item.path || (item.path !== '/' && path.startsWith(item.path));
            const Icon = item.icon;

            if (item.isPrimary) {
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex flex-col items-center justify-center min-h-[48px] select-none"
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    transition={SPRING_SNAPPY}
                    className="w-11 h-11 rounded-xl bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0E1116] flex items-center justify-center shadow-elevated"
                  >
                    <Icon className="h-5 w-5 stroke-[2.4]" />
                  </motion.div>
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
                className="relative flex flex-col items-center justify-center min-h-[48px] gap-0.5 rounded-xl select-none"
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-active"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0.5 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/12"
                  />
                )}
                <motion.div
                  whileTap={{ scale: 0.88 }}
                  transition={SPRING_SNAPPY}
                  className="relative z-10 flex flex-col items-center gap-0.5"
                >
                  {item.isProfile ? (
                    <UserAvatar
                      photoURL={userProfile?.photoURL || currentUser?.photoURL}
                      name={userProfile?.name || currentUser?.displayName}
                      email={userProfile?.email || currentUser?.email}
                      size="xs"
                    />
                  ) : (
                    <Icon
                      className={`h-[18px] w-[18px] transition-colors ${
                        isActive
                          ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                          : 'text-[#64748B] dark:text-[#9CA3AF]'
                      }`}
                    />
                  )}
                  <span
                    className={`text-[10px] leading-none transition-colors ${
                      isActive
                        ? 'text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                        : 'text-[#64748B] dark:text-[#9CA3AF] font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
