import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { useUnreadChatCount } from '../../hooks/useUnreadChatCount';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';

interface NavbarChatButtonProps {
  className?: string;
  isMobile?: boolean;
}

export const SegmentedChatIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <MessageSquare className={className} />
);

export const NavbarChatButton: React.FC<NavbarChatButtonProps> = ({ className = '' }) => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const unreadCount = useUnreadChatCount();
  const isActive = location.pathname.startsWith('/messages');
  const targetPath = currentUser ? '/messages' : '/login';

  return (
    <Link
      to={targetPath}
      aria-label="Direct messages"
      title={unreadCount > 0 ? `${unreadCount} unread` : 'Messages'}
      className={cn(
        'relative inline-flex items-center justify-center h-9 w-9 rounded-lg border transition-colors duration-150 shrink-0',
        isActive
          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
          : 'border-[#E5E7EB] bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:border-[#232933] dark:bg-[#151921] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1C222D]',
        className
      )}
    >
      <MessageSquare className="h-4 w-4" />
      {unreadCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-[#0F766E] dark:bg-[#2DD4BF] dark:text-[#0E1116] rounded-full border-2 border-white dark:border-[#0E1116] tabular-nums">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
};
