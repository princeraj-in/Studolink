import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Warning, CheckCircle, Info, X } from '@phosphor-icons/react';
import { SystemBroadcast, DEFAULT_BROADCAST } from '../admin/AdminBroadcastTab';

export const SystemBroadcastBanner: React.FC = () => {
  const location = useLocation();
  const [broadcast, setBroadcast] = useState<SystemBroadcast | null>(() => {
    try {
      const saved = localStorage.getItem('systemBroadcast');
      if (saved) return JSON.parse(saved);
      return DEFAULT_BROADCAST;
    } catch {
      return DEFAULT_BROADCAST;
    }
  });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem('systemBroadcast');
        if (saved) setBroadcast(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  if (location.pathname === '/login' || location.pathname === '/signup') return null;
  if (!broadcast || !broadcast.enabled || dismissed) return null;

  const toneClass =
    broadcast.type === 'warning'
      ? 'bg-amber-50 border-amber-200/80 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-200'
      : broadcast.type === 'success'
      ? 'bg-emerald-50 border-emerald-200/80 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-200'
      : 'bg-[#0F766E]/6 border-[#0F766E]/15 text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF]/20 dark:text-[#F3F4F6]';

  return (
    <div className={`w-full border-b text-xs font-medium py-2 px-4 ${toneClass}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {broadcast.type === 'warning' ? (
            <Warning className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" weight="fill" />
          ) : broadcast.type === 'success' ? (
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" weight="fill" />
          ) : (
            <Info className="w-4 h-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" weight="fill" />
          )}
          <span className="truncate">{broadcast.message}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {broadcast.actionText && broadcast.actionUrl && (
            <Link
              to={broadcast.actionUrl}
              className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline whitespace-nowrap"
            >
              {broadcast.actionText}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="w-6 h-6 rounded-full flex items-center justify-center text-current/60 hover:text-current transition-colors cursor-pointer"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
};
