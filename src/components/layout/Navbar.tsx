import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { UserAvatar } from '../common/UserAvatar';
import { NavbarChatButton } from './NavbarChatButton';
import { ThemeToggle } from '../common/ThemeToggle';
import { SPRING_SNAPPY } from '../ui/MotionPrimitives';

export function Navbar() {
  const { currentUser, userProfile, isAdmin } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navLinks = [
    { label: 'Explore', path: '/search' },
    { label: 'Marketplace', path: '/marketplace' },
    { label: 'Roommates', path: '/roommates' },
    { label: 'Budget', path: '/budget' },
    { label: 'Help', path: '/help' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'pt-2.5 pb-1 px-3 sm:px-6' : 'pt-0 pb-0 px-0'
      }`}
    >
      <div
        className={`mx-auto transition-all duration-300 ease-out ${
          scrolled
            ? 'max-w-5xl rounded-2xl surface-dock shadow-floating px-4 sm:px-5'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]/80 dark:border-[#232933]/80 bg-white/85 dark:bg-[#0E1116]/85 backdrop-blur-xl'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-14' : 'h-16'
          }`}
        >
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <motion.img
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={SPRING_SNAPPY}
              src="/logo.png"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/logo.svg';
              }}
              alt="Studolink"
              className="w-7 h-7 object-contain rounded-lg"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-[17px] font-bold tracking-[-0.02em] text-[#0F172A] dark:text-[#F3F4F6] whitespace-nowrap">
              Studolink
            </span>
          </Link>

          {/* Center Floating Pill Nav with Spring layoutId */}
          <nav
            aria-label="Primary navigation"
            className={`hidden md:flex items-center gap-1 text-sm font-medium rounded-full transition-colors ${
              scrolled
                ? 'p-1 bg-[#F1F5F9]/75 dark:bg-[#0E1116]/60'
                : 'p-1 bg-[#F1F5F9]/80 dark:bg-[#151921] border border-[#E5E7EB]/70 dark:border-[#232933]'
            }`}
          >
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white dark:bg-[#1C222D] shadow-xs border border-[#E5E7EB]/80 dark:border-[#323B49]/80"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <NavbarChatButton />

            {currentUser ? (
              <Link
                to={isAdmin ? '/admin' : '/profile'}
                onClick={() => {
                  if (isAdmin) {
                    localStorage.setItem('admin_view_mode', 'admin');
                    window.dispatchEvent(new Event('admin_mode_change'));
                  }
                }}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-colors shrink-0"
                title={userProfile?.name || currentUser.email || 'Profile'}
              >
                <UserAvatar
                  photoURL={userProfile?.photoURL || currentUser?.photoURL}
                  name={userProfile?.name || currentUser?.displayName}
                  email={userProfile?.email || currentUser?.email}
                  size="xs"
                />
                <span className="hidden lg:inline text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6] max-w-[100px] truncate">
                  {isAdmin ? 'Admin' : userProfile?.name?.split(' ')[0] || 'Account'}
                </span>
              </Link>
            ) : (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#0F766E] hover:bg-[#0D655E] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] dark:text-[#0E1116] transition-colors duration-150 whitespace-nowrap shrink-0 shadow-xs"
                >
                  Sign in
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
