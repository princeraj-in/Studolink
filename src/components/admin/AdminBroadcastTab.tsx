import React, { useState } from 'react';
import { Megaphone, CheckCircle2, AlertTriangle, Info, Eye, Save } from 'lucide-react';
import { toast } from 'sonner';

export interface SystemBroadcast {
  enabled: boolean;
  message: string;
  type: 'info' | 'warning' | 'success';
  actionText?: string;
  actionUrl?: string;
  updatedAt: number;
}

export const DEFAULT_BROADCAST: SystemBroadcast = {
  enabled: true,
  message: 'Exam Season 24/7 Helpline is Live! Verified student PGs and food meal facilities across Kota, Patna & Delhi.',
  type: 'info',
  actionText: 'Explore Verified PGs',
  actionUrl: '/search',
  updatedAt: Date.now(),
};

export const AdminBroadcastTab: React.FC = () => {
  const [broadcast, setBroadcast] = useState<SystemBroadcast>(() => {
    const saved = localStorage.getItem('systemBroadcast');
    return saved ? JSON.parse(saved) : DEFAULT_BROADCAST;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...broadcast, updatedAt: Date.now() };
    localStorage.setItem('systemBroadcast', JSON.stringify(updated));
    setBroadcast(updated);
    toast.success('System broadcast updated and pushed to student portal');
  };

  return (
    <div className="max-w-3xl space-y-6">

      <div>
        <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2">
          <Megaphone className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
          System Broadcasts
        </h3>
        <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
          Publish announcement banners across the top of the student portal.
        </p>
      </div>

      {/* Live Preview */}
      <div className="p-5 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#64748B] dark:text-[#9CA3AF] uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            Preview
          </span>
          <span
            className={`text-xs font-semibold ${
              broadcast.enabled
                ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                : 'text-[#64748B] dark:text-[#6B7280]'
            }`}
          >
            {broadcast.enabled ? 'Active' : 'Disabled'}
          </span>
        </div>

        {broadcast.enabled ? (
          <div
            className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-medium ${
              broadcast.type === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200'
                : broadcast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200'
                : 'bg-[#0F766E]/5 dark:bg-[#2DD4BF]/10 border-[#0F766E]/20 dark:border-[#2DD4BF]/30 text-[#0F172A] dark:text-[#F3F4F6]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {broadcast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : broadcast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Info className="w-4 h-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
              )}
              <span className="truncate">{broadcast.message}</span>
            </div>
            {broadcast.actionText && (
              <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-[11px] font-semibold shrink-0 self-start sm:self-auto">
                {broadcast.actionText} →
              </span>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-dashed border-[#CBD5E1] dark:border-[#323B49] text-center text-xs text-[#64748B] dark:text-[#9CA3AF]">
            Banner is toggled off and hidden from students.
          </div>
        )}
      </div>

      {/* Editor Form */}
      <form
        onSubmit={handleSave}
        className="p-6 rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] space-y-5"
      >
        {/* Toggle Switch */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933]">
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              Show banner to students
            </p>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-0.5">
              Display the announcement strip at the top of the app
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBroadcast(b => ({ ...b, enabled: !b.enabled }))}
            aria-label="Toggle broadcast banner"
            className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
              broadcast.enabled
                ? 'bg-[#0F766E] dark:bg-[#2DD4BF]'
                : 'bg-[#CBD5E1] dark:bg-[#323B49]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white dark:bg-[#0E1116] shadow-xs transition-transform ${
                broadcast.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Message Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
            Announcement Message
          </label>
          <textarea
            rows={3}
            value={broadcast.message}
            onChange={(e) => setBroadcast(b => ({ ...b, message: e.target.value }))}
            required
            placeholder="Type your message to students..."
            className="w-full p-3 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-sm placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] leading-relaxed"
          />
        </div>

        {/* Type Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
            Severity Style
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'info', label: 'Info (Teal)', active: 'border-[#0F766E] dark:border-[#2DD4BF] bg-[#0F766E]/5 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]' },
              { id: 'warning', label: 'Warning (Amber)', active: 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300' },
              { id: 'success', label: 'Success (Green)', active: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300' },
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setBroadcast(b => ({ ...b, type: t.id as any }))}
                className={`p-3 rounded-lg border text-xs font-semibold transition-colors text-left ${
                  broadcast.type === t.id
                    ? t.active
                    : 'bg-[#F8F9FB] dark:bg-[#1C222D] border-[#E5E7EB] dark:border-[#323B49] text-[#475569] dark:text-[#9CA3AF] hover:border-[#CBD5E1] dark:hover:border-[#475569]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Call to Action Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              Button Label (Optional)
            </label>
            <input
              type="text"
              value={broadcast.actionText || ''}
              onChange={(e) => setBroadcast(b => ({ ...b, actionText: e.target.value }))}
              placeholder="e.g. View PGs"
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-sm placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              Destination Route
            </label>
            <input
              type="text"
              value={broadcast.actionUrl || ''}
              onChange={(e) => setBroadcast(b => ({ ...b, actionUrl: e.target.value }))}
              placeholder="e.g. /search or /budget"
              className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-sm placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Save & Publish Broadcast</span>
        </button>

      </form>

    </div>
  );
};
