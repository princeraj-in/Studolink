import React, { useState } from 'react';
import { History, Shield, CheckCircle2, XCircle, Ban, Star, Trash2, UserCheck, RefreshCw, Download, Tag } from 'lucide-react';

export interface AuditLogEntry {
  id: string;
  actorUid?: string;
  actorEmail?: string;
  action: 'approve_listing' | 'reject_listing' | 'toggle_featured' | 'delete_listing' | 'change_role' | 'ban_user' | 'unban_user' | 'broadcast_update' | string;
  targetId?: string;
  targetUid?: string;
  details: string;
  actor?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface AdminAuditTabProps {
  logs: AuditLogEntry[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const AdminAuditTab: React.FC<AdminAuditTabProps> = ({ logs, onRefresh, isLoading }) => {
  const [filterAction, setFilterAction] = useState<string>('all');

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'approve_listing':
      case 'approve_pg_badge':
      case 'approve_student_badge':
        return <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />;
      case 'reject_listing':
      case 'reject_pg_badge':
      case 'reject_student_badge':
        return <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'toggle_featured':
        return <Star className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'ban_user':
      case 'unban_user':
        return <Ban className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'delete_listing':
      case 'delete_user':
        return <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'change_role':
        return <UserCheck className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />;
      default:
        return <Shield className="w-4 h-4 text-[#475569] dark:text-[#9CA3AF]" />;
    }
  };

  const getActionTextColor = (action: string) => {
    if (action.includes('approve')) return 'text-[#0F766E] dark:text-[#2DD4BF]';
    if (action.includes('reject') || action.includes('delete')) return 'text-rose-600 dark:text-rose-400';
    if (action.includes('ban')) return 'text-amber-700 dark:text-amber-400';
    if (action.includes('role')) return 'text-[#0F766E] dark:text-[#2DD4BF]';
    return 'text-[#475569] dark:text-[#9CA3AF]';
  };

  const exportAuditLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `studolink_audit_trail_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filteredLogs = filterAction === 'all'
    ? logs
    : logs.filter(l => l.action.toLowerCase().includes(filterAction.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2">
            <History className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            Audit Log
          </h3>
          <p className="text-sm text-[#64748B] dark:text-[#9CA3AF] mt-1">
            Persistent record of role updates, listing moderation, bans, and admin actions.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F3F4F6] px-3 py-2 rounded-lg bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}

          {logs.length > 0 && (
            <button
              onClick={exportAuditLogs}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white dark:text-[#0E1116] px-3 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-x-auto text-xs">
          {['all', 'role', 'approve', 'reject', 'ban', 'delete'].map(chip => (
            <button
              key={chip}
              onClick={() => setFilterAction(chip)}
              className={`px-3 py-1.5 rounded-md capitalize transition-colors shrink-0 font-medium ${
                filterAction === chip
                  ? 'bg-white dark:bg-[#151921] text-[#0F766E] dark:text-[#2DD4BF] shadow-xs font-semibold'
                  : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
              }`}
            >
              {chip === 'all' ? 'All' : chip}
            </button>
          ))}
        </div>
        <span className="text-[#64748B] dark:text-[#9CA3AF] text-xs tabular-nums">
          {filteredLogs.length} of {logs.length} records
        </span>
      </div>

      {/* Logs List */}
      <div className="rounded-xl bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] divide-y divide-[#E5E7EB] dark:divide-[#232933] overflow-hidden">
        {filteredLogs.map((log) => {
          const actorDisplay = log.actorEmail || log.actor || 'Admin';
          const target = log.targetId || log.targetUid;

          return (
            <div
              key={log.id}
              className="p-4 hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D]/60 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] shrink-0 mt-0.5">
                  {getActionIcon(log.action)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[11px] font-semibold uppercase tracking-wide ${getActionTextColor(log.action)}`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[#CBD5E1] dark:text-[#323B49]">·</span>
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F3F4F6] break-words">
                      {log.details}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#64748B] dark:text-[#9CA3AF] flex-wrap">
                    <span>
                      By <strong className="text-[#475569] dark:text-[#D1D5DB] font-medium">{actorDisplay}</strong>
                    </span>

                    {target && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#475569] dark:text-[#9CA3AF]">
                        <Tag className="w-3 h-3" />
                        {target.length > 20 ? `${target.substring(0, 16)}...` : target}
                      </span>
                    )}
                  </div>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="text-[11px] font-mono text-[#64748B] dark:text-[#6B7280] bg-[#F8F9FB] dark:bg-[#1C222D] px-2 py-1 rounded border border-[#E5E7EB] dark:border-[#232933] inline-block break-all">
                      {JSON.stringify(log.metadata)}
                    </div>
                  )}
                </div>
              </div>

              <div className="md:text-right shrink-0 text-xs text-[#64748B] dark:text-[#9CA3AF] tabular-nums pl-11 md:pl-0">
                <span className="block">{new Date(log.timestamp).toLocaleDateString()}</span>
                <span className="text-[11px] text-[#64748B] dark:text-[#6B7280] block">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          );
        })}

        {filteredLogs.length === 0 && (
          <div className="py-16 text-center px-4">
            <History className="w-8 h-8 mx-auto mb-2 text-[#64748B] dark:text-[#6B7280]" />
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              No audit events found
            </p>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
              Administrative actions appear here in real time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
