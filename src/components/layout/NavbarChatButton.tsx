import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChatCircleDots } from '@phosphor-icons/react';
import { useUnreadChatCount } from '../../hooks/useUnreadChatCount';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';
import { SPRING_SNAPPY } from '../ui/MotionPrimitives';

interface NavbarChatButtonProps {
  className?: string;
  isMobile?: boolean;
}

export const SegmentedChatIcon: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[18px]' }) => (
  <ChatCircleDots className={className} weight="duotone" />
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
        'relative inline-flex items-center justify-center h-9 w-9 rounded-full transition-colors duration-200 shrink-0',
        isActive
          ? 'bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
          : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] dark:hover:bg-[#1C222D]',
        className
      )}
    >
      <ChatCircleDots size={19} weight={isActive ? 'fill' : 'duotone'} />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={SPRING_SNAPPY}
            className="absolute top-0.5 right-0.5 flex items-center justify-center min-w-[16px] h-[16px] px-1 text-[10px] font-bold text-white bg-[#0F766E] dark:bg-[#2DD4BF] dark:text-[#0E1116] rounded-full ring-2 ring-white dark:ring-[#0E1116] tabular-nums"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
};
