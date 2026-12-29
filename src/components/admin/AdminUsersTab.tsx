import React, { useState, useEffect } from 'react';
import {
  Users, Search, Ban, Trash2, CheckCircle2,
  Briefcase, ExternalLink, UserPlus, RefreshCw, Copy, Check, X,
  GraduationCap, Clock, Camera, Lock
} from 'lucide-react';
import { UserProfile, Role, StudentVerificationData, isSuperAdminEmail } from '../../types';
import { VerifiedStudentBadge } from '../common/TrustBadge';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { toast } from 'sonner';

interface AdminUsersTabProps {
  users: UserProfile[];
  onRoleChange: (uid: string, newRole: Role) => void;
  onBanToggle: (uid: string, currentBanned: boolean) => void;
  onDeleteUser: (uid: string) => void;
  onCreateOrLinkUser?: (userData: {
    uid: string;
    email: string;
    name?: string;
    role?: Role;
    phone?: string;
  }) => Promise<void>;
  onRefreshUsers?: () => Promise<void>;
  onApproveStudentVerification?: (uid: string) => void;
  onRejectStudentVerification?: (uid: string, reason?: string) => void;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  onRoleChange,
  onBanToggle,
  onDeleteUser,
  onCreateOrLinkUser,
  onRefreshUsers,
  onApproveStudentVerification,
  onRejectStudentVerification,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'contributor' | 'admin' | 'student_pending' | 'student_verified'>('all');
  const [search, setSearch] = useState('');
  const [inspectUser, setInspectUser] = useState<UserProfile | null>(null);
  const [inspectStudentVerification, setInspectStudentVerification] = useState<UserProfile | null>(null);
  const [privateVerificationData, setPrivateVerificationData] = useState<StudentVerificationData | null>(null);
  const [isLoadingPrivateData, setIsLoadingPrivateData] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch private verification subcollection /users/{uid}/private/verification when inspecting a student
  useEffect(() => {
    if (!inspectStudentVerification) {
      setPrivateVerificationData(null);
      setIsLoadingPrivateData(false);
      return;
    }
    const uid = inspectStudentVerification.uid;
    if (!uid) return;

    let isMounted = true;
    setIsLoadingPrivateData(true);
    getDoc(doc(db, 'users', uid, 'private', 'verification'))
      .then((snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          setPrivateVerificationData(snap.data() as StudentVerificationData);
        } else {
          setPrivateVerificationData(inspectStudentVerification.studentVerificationData || null);
        }
      })
      .catch((err) => {
        console.warn('Could not read private verification doc:', err);
        if (isMounted) {
          setPrivateVerificationData(inspectStudentVerification.studentVerificationData || null);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingPrivateData(false);
      });

    return () => {
      isMounted = false;
    };
  }, [inspectStudentVerification]);

  // Fetch private details subcollection /users/{uid}/private/details when inspecting a user
  useEffect(() => {
    if (!inspectUser) return;
    const uid = inspectUser.uid;
    if (!uid) return;

    let isMounted = true;
    getDoc(doc(db, 'users', uid, 'private', 'details'))
      .then((snap) => {
        if (!isMounted) return;
        if (snap.exists()) {
          const privateData = snap.data();
          setInspectUser((prev) => prev ? { ...prev, ...privateData } : prev);
        }
      })
      .catch((err) => {
        console.warn('Could not read private details doc in admin inspection:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [inspectUser?.uid]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // New user form state
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<Role>('user');
  const [newPhone, setNewPhone] = useState('');
  const [submittingUser, setSubmittingUser] = useState(false);

  const studentPendingCount = users.filter(u => u.studentVerificationStatus === 'pending').length;
  const studentVerifiedCount = users.filter(u => u.isStudentVerified).length;

  const filtered = users.filter((u) => {
    let matchesRole = true;
    if (roleFilter === 'student_pending') {
      matchesRole = u.studentVerificationStatus === 'pending';
    } else if (roleFilter === 'student_verified') {
      matchesRole = !!u.isStudentVerified;
    } else if (roleFilter !== 'all') {
      matchesRole = u.role === roleFilter;
    }

    const q = search.toLowerCase();
    const matchesSearch = search === '' ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.city?.toLowerCase().includes(q) ||
      u.businessName?.toLowerCase().includes(q) ||
      u.studentVerificationData?.collegeOrCoaching?.toLowerCase().includes(q) ||
      u.studentVerificationData?.rollOrIdNumber?.toLowerCase().includes(q) ||
      u.phone?.includes(q) ||
      u.uid?.toLowerCase().includes(q);

    return matchesRole && matchesSearch;
  });

  const contributorsCount = users.filter(u => u.role === 'contributor').length;
  const adminsCount = users.filter(u => u.role === 'admin').length;
  const studentsCount = users.filter(u => u.role === 'user').length;
  const bannedCount = users.filter(u => u.banned).length;

  const handleRefresh = async () => {
    if (!onRefreshUsers) return;
    setIsRefreshing(true);
    try {
      await onRefreshUsers();
      toast.success('User list synced from Firestore!');
    } catch {
      toast.error('Failed to refresh users');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCopyUid = (uid: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(uid);
    toast.success('UID copied to clipboard');
    setTimeout(() => setCopiedUid(null), 2000);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim()) {
      toast.error('Please fill in both UID and Email');
      return;
    }
    if (!onCreateOrLinkUser) return;

    setSubmittingUser(true);
    try {
      await onCreateOrLinkUser({
        uid: newUid.trim(),
        email: newEmail.trim(),
        name: newName.trim(),
        role: newRole,
        phone: newPhone.trim(),
      });
      setShowAddModal(false);
      setNewUid('');
      setNewEmail('');
      setNewName('');
      setNewPhone('');
      setNewRole('user');
    } catch {
      // Handled in parent
    } finally {
      setSubmittingUser(false);
    }
  };

  const formatJoinDate = (val: any) => {
    if (!val) return 'Active';
    try {
      if (typeof val === 'number') {
        return new Date(val).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      if (typeof val.toDate === 'function') {
        return val.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      if (val.seconds) {
        return new Date(val.seconds * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      const d = new Date(val);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      }
    } catch {
      return 'Active';
    }
    return 'Active';
  };

  const tabClass = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
      active
        ? 'bg-white dark:bg-[#151921] text-[#0F172A] dark:text-[#F3F4F6] shadow-xs font-semibold'
        : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
    }`;

  return (
    <div className="space-y-5">

      {/* Top Filter and Actions Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">

        {/* Segmented Role Filters */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] overflow-x-auto custom-scrollbar">
          <button onClick={() => setRoleFilter('all')} className={tabClass(roleFilter === 'all')}>
            All ({users.length})
          </button>
          <button onClick={() => setRoleFilter('contributor')} className={tabClass(roleFilter === 'contributor')}>
            Providers ({contributorsCount})
          </button>
          <button onClick={() => setRoleFilter('user')} className={tabClass(roleFilter === 'user')}>
            Students ({studentsCount})
          </button>
          <button onClick={() => setRoleFilter('admin')} className={tabClass(roleFilter === 'admin')}>
            Admins ({adminsCount})
          </button>
          <button onClick={() => setRoleFilter('student_pending')} className={tabClass(roleFilter === 'student_pending')}>
            <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>ID Pending ({studentPendingCount})</span>
          </button>
          <button onClick={() => setRoleFilter('student_verified')} className={tabClass(roleFilter === 'student_verified')}>
            <GraduationCap className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Verified ({studentVerifiedCount})</span>
          </button>
          {bannedCount > 0 && (
            <span className="px-2 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap tabular-nums">
              {bannedCount} banned
            </span>
          )}
        </div>

        {/* Search & Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, UID..."
              className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
            />
          </div>

          {onRefreshUsers && (
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-lg bg-white dark:bg-[#151921] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#475569] dark:text-[#9CA3AF] transition-colors disabled:opacity-50"
              title="Refresh users from Firestore"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#0F766E] dark:text-[#2DD4BF]' : ''}`} />
            </button>
          )}

          {onCreateOrLinkUser && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors flex items-center gap-1.5 shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Link User</span>
            </button>
          )}
        </div>

      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-[#E5E7EB] dark:border-[#232933] bg-white dark:bg-[#151921] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] dark:bg-[#1C222D] border-b border-[#E5E7EB] dark:border-[#232933] text-[#64748B] dark:text-[#9CA3AF] text-[11px] font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">User Profile</th>
                <th className="py-3 px-4">Contact & City</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#232933] text-xs">
              {filtered.map((u) => (
                <tr
                  key={u.uid}
                  className={`hover:bg-[#F8F9FB] dark:hover:bg-[#1C222D]/60 transition-colors ${
                    u.banned ? 'opacity-60 bg-rose-50/50 dark:bg-rose-950/15' : ''
                  }`}
                >
                  {/* Name & Avatar & UID */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center justify-center font-semibold text-[#0F766E] dark:text-[#2DD4BF] text-sm shrink-0 overflow-hidden">
                        {u.photoURL ? (
                          <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover object-top" />
                        ) : (
                          u.name?.charAt(0).toUpperCase() || u.email?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm truncate">
                            {u.name || 'Unnamed User'}
                          </span>
                          {u.isStudentVerified && <VerifiedStudentBadge size="sm" />}
                          {u.studentVerificationStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => setInspectStudentVerification(u)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                              title="Review student verification request"
                            >
                              <Clock className="w-3 h-3" /> ID Pending
                            </button>
                          )}
                          {u.banned && (
                            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase">
                              Banned
                            </span>
                          )}
                          {isSuperAdminEmail(u.email) && (
                            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                              Superadmin
                            </span>
                          )}
                        </div>
                        <p className="text-[#64748B] dark:text-[#9CA3AF] text-[11px] truncate">{u.email || 'No email'}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-[#64748B] dark:text-[#6B7280] font-mono">
                            {u.uid?.substring(0, 10)}...
                          </span>
                          <button
                            onClick={() => handleCopyUid(u.uid)}
                            className="text-[#64748B] hover:text-[#0F766E] dark:text-[#6B7280] dark:hover:text-[#2DD4BF] transition-colors"
                            title="Copy full UID"
                          >
                            {copiedUid === u.uid ? <Check className="w-3 h-3 text-[#0F766E] dark:text-[#2DD4BF]" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Contact & Location */}
                  <td className="py-3.5 px-4">
                    <div className="text-[#0F172A] dark:text-[#F3F4F6] font-medium tabular-nums">{u.phone || 'No phone'}</div>
                    <div className="text-[#64748B] dark:text-[#9CA3AF] text-[11px]">{u.city || 'Unassigned'}</div>
                  </td>

                  {/* Role Selector */}
                  <td className="py-3.5 px-4">
                    {isSuperAdminEmail(u.email) ? (
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        Super Admin
                      </span>
                    ) : (
                      <select
                        value={u.role || 'user'}
                        onChange={(e) => onRoleChange(u.uid, e.target.value as Role)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-[#323B49] bg-[#F8F9FB] dark:bg-[#1C222D] text-[#0F172A] dark:text-[#F3F4F6] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                      >
                        <option value="user">Student / User</option>
                        <option value="contributor">Provider</option>
                        <option value="admin">Admin</option>
                      </select>
                    )}
                  </td>

                  {/* Joined Date */}
                  <td className="py-3.5 px-4 text-[#64748B] dark:text-[#9CA3AF] tabular-nums">
                    {formatJoinDate(u.createdAt)}
                  </td>

                  {/* Controls */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {(u.studentVerificationStatus === 'pending' || u.isStudentVerified || u.studentVerificationData) && (
                        <button
                          onClick={() => setInspectStudentVerification(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            u.studentVerificationStatus === 'pending'
                              ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50'
                              : 'text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/10 dark:hover:bg-[#2DD4BF]/10'
                          }`}
                          title="Review Student Verification"
                        >
                          <GraduationCap className="w-4 h-4" />
                        </button>
                      )}

                      {u.role === 'contributor' && (
                        <button
                          onClick={() => setInspectUser(u)}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
                          title="View Business Profile"
                        >
                          <Briefcase className="w-4 h-4" />
                        </button>
                      )}

                      {isSuperAdminEmail(u.email) ? (
                        <span className="p-1.5 text-[#CBD5E1] dark:text-[#323B49] cursor-not-allowed" title="Super Admin cannot be banned">
                          <Ban className="w-4 h-4" />
                        </span>
                      ) : (
                        <button
                          onClick={() => onBanToggle(u.uid, u.banned || false)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            u.banned
                              ? 'text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/10 dark:hover:bg-[#2DD4BF]/10'
                              : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                          }`}
                          title={u.banned ? 'Unban Account' : 'Ban Account'}
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      )}

                      {isSuperAdminEmail(u.email) ? (
                        <span className="p-1.5 text-[#CBD5E1] dark:text-[#323B49] cursor-not-allowed" title="Super Admin cannot be deleted">
                          <Trash2 className="w-4 h-4" />
                        </span>
                      ) : (
                        <button
                          onClick={() => onDeleteUser(u.uid)}
                          className="p-1.5 rounded-lg text-[#64748B] dark:text-[#9CA3AF] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          title="Delete User Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Users className="w-8 h-8 mx-auto mb-2 text-[#64748B] dark:text-[#6B7280]" />
                    <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm">
                      No users found
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mt-1">
                      Try adjusting your search or role filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Link User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#232933]">
              <div className="flex items-center gap-2 text-[#0F172A] dark:text-[#F3F4F6] font-display font-bold">
                <UserPlus className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Link Firebase Auth User</span>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] leading-relaxed">
              If an account exists in Firebase Authentication but isn't listed here yet, enter its User UID and Email below to register it in Firestore.
            </p>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#0F172A] dark:text-[#F3F4F6] font-semibold mb-1">
                  User UID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newUid}
                  onChange={(e) => setNewUid(e.target.value)}
                  placeholder="e.g. bpT3jt8HWserk..."
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] font-mono text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
              </div>

              <div>
                <label className="block text-[#0F172A] dark:text-[#F3F4F6] font-semibold mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. user@gmail.com"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#0F172A] dark:text-[#F3F4F6] font-semibold mb-1">
                    Display Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Neha"
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                  />
                </div>

                <div>
                  <label className="block text-[#0F172A] dark:text-[#F3F4F6] font-semibold mb-1">
                    Role
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as Role)}
                    className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                  >
                    <option value="user">Student / User</option>
                    <option value="contributor">Contributor (Provider)</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#0F172A] dark:text-[#F3F4F6] font-semibold mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#323B49] text-[#0F172A] dark:text-[#F3F4F6] text-xs focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E7EB] dark:border-[#232933]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingUser}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-white dark:text-[#0E1116] bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] transition-colors disabled:opacity-50"
                >
                  {submittingUser ? 'Linking...' : 'Register User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contributor Inspect Modal */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#232933]">
              <div className="flex items-center gap-2 text-[#0F172A] dark:text-[#F3F4F6] font-display font-bold">
                <Briefcase className="w-4.5 h-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Provider Profile</span>
              </div>
              <button
                onClick={() => setInspectUser(null)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-[#64748B] dark:text-[#9CA3AF]">Business Name</p>
                <p className="text-[#0F172A] dark:text-[#F3F4F6] font-semibold text-sm mt-0.5">
                  {inspectUser.businessName || inspectUser.name}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] dark:text-[#9CA3AF]">Business Type</p>
                <p className="text-[#0F172A] dark:text-[#F3F4F6] font-medium mt-0.5">
                  {inspectUser.businessType || 'PG / Hostel / Mess'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] dark:text-[#9CA3AF]">Phone</p>
                <p className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold mt-0.5 tabular-nums">
                  {inspectUser.phone || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-[#64748B] dark:text-[#9CA3AF]">City & Address</p>
                <p className="text-[#0F172A] dark:text-[#F3F4F6] mt-0.5">
                  {inspectUser.city ? `${inspectUser.city} (${inspectUser.pincode || ''})` : 'Unassigned'}
                </p>
                {inspectUser.address && (
                  <p className="text-[#64748B] dark:text-[#9CA3AF] mt-0.5">{inspectUser.address}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Verification Inspection Modal */}
      {inspectStudentVerification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#232933]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#0F766E]/10 dark:bg-[#2DD4BF]/10 text-[#0F766E] dark:text-[#2DD4BF]">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                      Student Verification
                    </h3>
                    {inspectStudentVerification.isStudentVerified && <VerifiedStudentBadge size="sm" />}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                    ID proof & enrollment check
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectStudentVerification(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Applicant Profile Bar */}
            <div className="p-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#E5E7EB] dark:border-[#232933] flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#323B49] flex items-center justify-center font-semibold text-[#0F766E] dark:text-[#2DD4BF] text-base shrink-0 overflow-hidden">
                {inspectStudentVerification.photoURL ? (
                  <img src={inspectStudentVerification.photoURL} alt="" className="w-full h-full object-cover object-top" />
                ) : (
                  inspectStudentVerification.name?.charAt(0).toUpperCase() || 'S'
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6] text-sm truncate">
                  {inspectStudentVerification.name || 'Student'}
                </p>
                <p className="text-[#64748B] dark:text-[#9CA3AF] text-xs truncate">
                  {inspectStudentVerification.email}
                </p>
                <p className="text-xs text-[#0F766E] dark:text-[#2DD4BF] mt-0.5 tabular-nums">
                  {inspectStudentVerification.phone || 'No phone'}
                </p>
              </div>
              <span
                className={`text-xs font-semibold shrink-0 ${
                  inspectStudentVerification.isStudentVerified
                    ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                    : inspectStudentVerification.studentVerificationStatus === 'pending'
                    ? 'text-amber-700 dark:text-amber-400'
                    : inspectStudentVerification.studentVerificationStatus === 'rejected'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#64748B] dark:text-[#9CA3AF]'
                }`}
              >
                {inspectStudentVerification.isStudentVerified
                  ? 'Verified'
                  : inspectStudentVerification.studentVerificationStatus === 'pending'
                  ? 'Pending'
                  : inspectStudentVerification.studentVerificationStatus === 'rejected'
                  ? 'Rejected'
                  : 'Not applied'}
              </span>
            </div>

            {/* Application Data */}
            {isLoadingPrivateData ? (
              <div className="flex flex-col items-center justify-center p-8 bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] text-[#64748B] dark:text-[#9CA3AF] gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" />
                <span className="text-xs">Loading verification document...</span>
              </div>
            ) : (privateVerificationData || inspectStudentVerification.studentVerificationData) ? (
              (() => {
                const verificationData = privateVerificationData || inspectStudentVerification.studentVerificationData!;
                return (
                  <div className="space-y-3 bg-[#F8F9FB] dark:bg-[#1C222D] p-4 rounded-xl border border-[#E5E7EB] dark:border-[#232933] text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB] dark:border-[#232933] text-[11px]">
                      <span className="text-[#0F766E] dark:text-[#2DD4BF] font-medium flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>{privateVerificationData ? 'Private verification storage' : 'Legacy record'}</span>
                      </span>
                      <span className="text-[#64748B] dark:text-[#9CA3AF]">
                        {verificationData.isLiveCameraCaptured ? 'Live camera' : 'URL link'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Institute / College</span>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-[#F3F4F6]">
                        {verificationData.collegeOrCoaching || 'Not provided'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E5E7EB] dark:border-[#232933]">
                      <div>
                        <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Roll No. / ID</span>
                        <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                          {verificationData.rollOrIdNumber || 'Not provided'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] dark:text-[#9CA3AF] block mb-0.5">Course / Exam</span>
                        <span className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
                          {verificationData.courseOrExam || 'Not specified'}
                        </span>
                      </div>
                    </div>

                    {verificationData.idProofUrl && (
                      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#232933] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[#64748B] dark:text-[#9CA3AF]">ID Proof</span>
                            <span className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] flex items-center gap-1">
                              {verificationData.isLiveCameraCaptured ? (
                                <>
                                  <Camera className="w-3 h-3" /> Live capture
                                </>
                              ) : (
                                <>
                                  <ExternalLink className="w-3 h-3" /> URL link
                                </>
                              )}
                            </span>
                          </div>
                          <a
                            href={verificationData.idProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#0F766E] dark:text-[#2DD4BF] hover:underline flex items-center gap-1 font-medium"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open full size</span>
                          </a>
                        </div>
                        <div className="rounded-lg overflow-hidden border border-[#E5E7EB] dark:border-[#323B49] max-h-56 bg-white dark:bg-[#0E1116] flex items-center justify-center p-1">
                          <img
                            src={verificationData.idProofUrl}
                            alt="Student ID Card"
                            className="max-h-56 object-contain rounded"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-[#9CA3AF]">
                          Check lighting consistency, official institute seal/watermark, aligned text, and roll number format.
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#232933] text-[11px] text-[#64748B] dark:text-[#6B7280] tabular-nums">
                      Submitted: {verificationData.submittedAt ? new Date(verificationData.submittedAt).toLocaleString() : 'Recent'}
                    </div>
                  </div>
                );
              })()
            ) : (
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] italic bg-[#F8F9FB] dark:bg-[#1C222D] p-4 rounded-xl">
                No student verification submission on record.
              </p>
            )}

            {/* Moderation Actions */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5E7EB] dark:border-[#232933]">
              <button
                type="button"
                onClick={() => setInspectStudentVerification(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-[#475569] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#1C222D] transition-colors"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {onRejectStudentVerification && (inspectStudentVerification.isStudentVerified || inspectStudentVerification.studentVerificationStatus === 'pending') && (
                  <button
                    type="button"
                    onClick={() => {
                      onRejectStudentVerification(inspectStudentVerification.uid);
                      setInspectStudentVerification(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {inspectStudentVerification.isStudentVerified ? 'Revoke Badge' : 'Reject'}
                  </button>
                )}

                {onApproveStudentVerification && !inspectStudentVerification.isStudentVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      onApproveStudentVerification(inspectStudentVerification.uid);
                      setInspectStudentVerification(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Student</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
