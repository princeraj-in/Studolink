import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { UserAvatar } from '../common/UserAvatar';
import { NavbarChatButton } from './NavbarChatButton';
import { ThemeToggle } from '../common/ThemeToggle';

export function Navbar() {
  const { currentUser, userProfile, isAdmin } = useAuth();
  const location = useLocation();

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
    <header className="sticky top-0 z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <img
              src="/logo.png"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/logo.svg';
              }}
              alt="Studolink"
              className="w-7 h-7 object-contain rounded-lg"
              referrerPolicy="no-referrer"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F3F4F6] whitespace-nowrap">
              Studolink
            </span>
          </Link>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'text-[#0F766E] dark:text-[#2DD4BF] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0F766E] dark:bg-[#2DD4BF]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Minimal theme toggle + chat + single primary action / account */}
          <div className="flex items-center gap-2.5 shrink-0">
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
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] hover:border-[#CBD5E1] dark:hover:border-[#323B49] transition-colors shrink-0"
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
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#0F766E] hover:bg-[#0D655E] text-white dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] dark:text-[#0E1116] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
