import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  BookmarkSimple,
  Buildings,
  Storefront,
  GearSix,
  SignOut,
  ShieldCheck,
  CaretDown,
  Plus,
} from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { UserAvatar } from '../common/UserAvatar';
import { NavbarChatButton } from './NavbarChatButton';
import { ThemeToggle } from '../common/ThemeToggle';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../ui/MotionPrimitives';

export function Navbar() {
  const { currentUser, userProfile, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const navRailRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKey);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const updateSpotlight = (el: HTMLElement | null, clientX: number, clientY: number) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  };

  const clearSpotlight = (el: HTMLElement | null) => {
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
  };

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

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'pt-2.5 pb-1 px-3 sm:px-6' : 'pt-0 pb-0 px-0'
      }`}
    >
      <div
        ref={headerBarRef}
        onMouseMove={(e) => updateSpotlight(headerBarRef.current, e.clientX, e.clientY)}
        onMouseLeave={() => clearSpotlight(headerBarRef.current)}
        className={`mx-auto transition-all duration-300 ease-out ${
          scrolled
            ? 'max-w-5xl rounded-full surface-dock shadow-floating px-4 sm:px-5 spotlight-surface'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]/70 dark:border-[#232933]/70 bg-white/88 dark:bg-[#0E1116]/88 backdrop-blur-xl'
        }`}
      >
        <div
          className={`relative z-10 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-14' : 'h-16'
          }`}
        >
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <motion.img
              whileHover={{ rotate: -5, scale: 1.05 }}
              transition={SPRING_SNAPPY}
              src="/logo.png"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/logo.svg';
              }}
              alt="Studolink"
              className="w-7 h-7 object-contain rounded-lg"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-[17px] font-bold tracking-[-0.025em] text-[#0F172A] dark:text-[#F3F4F6] whitespace-nowrap">
              Studolink
            </span>
          </Link>

          {/* Zone 2: Quiet Editorial Spotlight Nav Rail */}
          <nav
            ref={navRailRef}
            aria-label="Primary navigation"
            onMouseMove={(e) => updateSpotlight(navRailRef.current, e.clientX, e.clientY)}
            onMouseLeave={() => {
              clearSpotlight(navRailRef.current);
              setHoveredPath(null);
            }}
            className={`hidden md:flex items-center gap-0.5 p-1 rounded-full text-[13.5px] transition-all duration-300 spotlight-surface spotlight-clip ${
              scrolled
                ? 'bg-transparent'
                : 'bg-[#F1F5F9]/75 dark:bg-[#151921]/85 border border-[#E5E7EB]/80 dark:border-[#232933]'
            }`}
          >
            {navLinks.map((link) => {
              const active = isActive(link.path);
              const hovered = hoveredPath === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onMouseEnter={() => setHoveredPath(link.path)}
                  className={`relative px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'text-[#0F172A] dark:text-[#F3F4F6] font-semibold'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] font-medium'
                  }`}
                >
                  {/* Sliding Hover Spotlight Pill */}
                  <AnimatePresence>
                    {hovered && !active && (
                      <motion.span
                        layoutId="nav-spotlight-hover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-[#0F172A]/[0.045] dark:bg-white/[0.06] z-0"
                      />
                    )}
                  </AnimatePresence>

                  {/* Active Spotlight Pill + Crisp Top Beam Indicator */}
                  {active && (
                    <motion.span
                      layoutId="nav-spotlight-active"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-white dark:bg-[#1C222D] border border-[#E5E7EB]/90 dark:border-[#323B49] shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset] overflow-hidden z-0"
                    >
                      <span className="absolute inset-x-3 top-0 h-[2px] rounded-b-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
                      <span className="absolute inset-0 spotlight-cone opacity-70" />
                    </motion.span>
                  )}

                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Unified Circular Ghost Controls + Account Menu */}
          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle />
            <NavbarChatButton />

            {currentUser ? (
              <div ref={menuRef} className="relative ml-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors cursor-pointer shrink-0 border border-[#E5E7EB]/80 dark:border-[#232933]/80"
                >
                  <UserAvatar
                    photoURL={userProfile?.photoURL || currentUser?.photoURL}
                    name={userProfile?.name || currentUser?.displayName}
                    email={userProfile?.email || currentUser?.email}
                    size="xs"
                  />
                  <span className="hidden lg:inline text-[13px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] max-w-[96px] truncate">
                    {isAdmin ? 'Admin' : userProfile?.name?.split(' ')[0] || 'Account'}
                  </span>
                  <CaretDown
                    size={12}
                    weight="bold"
                    className={`hidden lg:inline text-[#64748B] dark:text-[#9CA3AF] transition-transform duration-200 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                      role="menu"
                      className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] shadow-floating overflow-hidden z-50"
                    >
                      <div className="px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#232933]">
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6] truncate">
                          {userProfile?.name || currentUser.displayName || 'Student'}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] truncate mt-0.5">
                          {userProfile?.email || currentUser.email}
                        </p>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => {
                              localStorage.setItem('admin_view_mode', 'admin');
                              window.dispatchEvent(new Event('admin_mode_change'));
                            }}
                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/8 dark:hover:bg-[#2DD4BF]/10 transition-colors"
                          >
                            <ShieldCheck size={17} weight="duotone" />
                            <span>Admin console</span>
                          </Link>
                        )}
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <User size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          <span>Profile &amp; ID</span>
                        </Link>
                        <Link
                          to="/saved-listings"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <BookmarkSimple size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          <span>Saved places</span>
                        </Link>
                        <Link
                          to="/my-listings"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <Buildings size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          <span>My listings</span>
                        </Link>
                        <Link
                          to="/my-marketplace"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <Storefront size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          <span>Marketplace ads</span>
                        </Link>
                      </div>

                      <div className="p-1.5 border-t border-[#F1F5F9] dark:border-[#232933] space-y-0.5">
                        <Link
                          to="/add-listing"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <Plus size={17} weight="bold" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                          <span>List a property</span>
                        </Link>
                        <Link
                          to="/settings"
                          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] dark:text-[#F3F4F6] hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D] transition-colors"
                        >
                          <GearSix size={17} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                          <span>Settings</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <SignOut size={17} weight="duotone" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="ml-1">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full text-[13px] font-semibold bg-[#0F766E] hover:bg-[#0D655E] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] dark:text-[#0E1116] transition-colors duration-150 whitespace-nowrap shrink-0"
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
