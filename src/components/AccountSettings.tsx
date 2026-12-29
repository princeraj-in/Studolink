import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme, ThemeMode } from '../contexts/ThemeContext';
import { db, auth } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { uploadImage } from '../lib/storage';
import { sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { parseAuthError } from '../lib/authError';
import {
  User,
  Camera,
  Moon,
  Sun,
  Monitor,
  Lock,
  Bell,
  ShieldCheck,
  EnvelopeSimple,
  Code,
  CaretRight,
  SignOut,
  Scales,
  ArrowSquareOut,
  WarningCircle,
  Translate,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { SPRING_SNAPPY } from './ui/MotionPrimitives';
import { Link } from 'react-router-dom';
import { useLanguage, LANGUAGE_OPTIONS } from '../contexts/LanguageContext';

export default function AccountSettings() {
  const { currentUser, userProfile, logout, updateLocalProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [name, setName] = useState(userProfile?.name || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [businessName, setBusinessName] = useState(userProfile?.businessName || '');
  const [businessType, setBusinessType] = useState(userProfile?.businessType || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [notifications, setNotifications] = useState(localStorage.getItem('notifications') !== 'false');

  useEffect(() => {
    setName(userProfile?.name || '');
    setPhone(userProfile?.phone || '');
    setBusinessName(userProfile?.businessName || '');
    setBusinessType(userProfile?.businessType || '');
    setCity(userProfile?.city || '');
    setAddress(userProfile?.address || '');
  }, [userProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);
    setMessage({ type: '', text: '' });

    const trimmedName = name.trim() || currentUser.displayName || 'User';
    const trimmedPhone = phone.trim();
    const trimmedCity = city.trim();
    const trimmedAddress = address.trim();
    const trimmedBusinessName = businessName.trim();
    const trimmedBusinessType = businessType.trim();

    updateLocalProfile({
      name: trimmedName,
      phone: trimmedPhone,
      city: trimmedCity,
      address: trimmedAddress,
      businessName: trimmedBusinessName,
      businessType: trimmedBusinessType,
    });

    if (auth.currentUser && trimmedName) {
      updateProfile(auth.currentUser, { displayName: trimmedName }).catch(() => {});
    }

    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const publicData: Record<string, any> = {
        uid: currentUser.uid,
        name: trimmedName,
        email: currentUser.email || userProfile?.email || '',
        role: userProfile?.role || 'user',
        updatedAt: Date.now(),
      };
      if (trimmedCity) publicData.city = trimmedCity;
      if (userProfile?.createdAt) publicData.createdAt = userProfile.createdAt;

      await setDoc(userRef, publicData, { merge: true });

      const privateDetailsRef = doc(db, 'users', currentUser.uid, 'private', 'details');
      const privateData: Record<string, any> = {
        phone: trimmedPhone || '',
        address: trimmedAddress || '',
        businessName: trimmedBusinessName || '',
        businessType: trimmedBusinessType || '',
        updatedAt: Date.now(),
      };
      await setDoc(privateDetailsRef, privateData, { merge: true });

      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
      } catch {
        // Structured Firestore error logged
      }

      if (error?.message?.includes('Missing or insufficient permissions') || error?.code === 'permission-denied') {
        setMessage({
          type: 'success',
          text: 'Profile updated locally. Cloud sync pending database permissions.'
        });
      } else {
        setMessage({
          type: 'error',
          text: error?.message || 'Failed to update cloud profile'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const photoURL = await uploadImage(file);

      if (photoURL) {
        updateLocalProfile({ photoURL });
        if (auth.currentUser) {
          updateProfile(auth.currentUser, { photoURL }).catch(() => {});
        }

        const userRef = doc(db, 'users', currentUser.uid);
        await setDoc(userRef, { photoURL, uid: currentUser.uid, updatedAt: Date.now() }, { merge: true });
        setMessage({ type: 'success', text: 'Profile photo updated!' });
      }
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
      } catch {
        // Structured Firestore error logged
      }
      setMessage({ type: 'error', text: error.message || 'Failed to upload photo' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!currentUser?.email) return;
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const actionCodeSettings = {
        url: typeof window !== 'undefined' ? `${window.location.origin}/login` : 'https://studolink.imprince.me/login',
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, currentUser.email, actionCodeSettings);
      setMessage({ type: 'success', text: `Password reset link sent to ${currentUser.email}! Please check your Inbox and Spam/Junk folder.` });
    } catch (error: any) {
      const parsed = parseAuthError(error);
      setMessage({ type: 'error', text: parsed.message || 'Failed to send reset email' });
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = async (newTheme: ThemeMode) => {
    setTheme(newTheme);

    if (currentUser) {
      try {
        await setDoc(doc(db, 'users', currentUser.uid), {
          themePreference: newTheme
        }, { merge: true });
      } catch (error) {
        console.warn("Notice: Failed to sync theme preference to Firestore:", error);
      }
    }
  };

  const handleNotificationToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem('notifications', newValue.toString());
  };

  const isGoogleProvider = currentUser?.providerData.some(p => p.providerId === 'google.com');

  const cardCls = 'bg-white dark:bg-[#151921] border border-[#E5E7EB] dark:border-[#232933] rounded-2xl p-6';
  const inputCls = 'w-full px-4 py-2.5 bg-[#F8F9FB] dark:bg-[#1C222D] border border-[#CBD5E1] dark:border-[#323B49] rounded-xl text-[#0F172A] dark:text-[#F3F4F6] placeholder-[#64748B] dark:placeholder-[#6B7280] focus:outline-none focus:border-[#0F766E] dark:focus:border-[#2DD4BF] transition-colors text-sm';
  const labelCls = 'block text-xs font-semibold text-[#475569] dark:text-[#9CA3AF] mb-1.5';

  return (
    <div className="space-y-6">
      {message.text && (
        <div
          className={`p-4 rounded-xl text-sm font-medium border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30'
              : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Profile Management */}
      <div className={cardCls}>
        <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-5 flex items-center gap-2.5">
          <User size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
          Profile management
        </h3>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="relative h-24 w-24 bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 border border-[#E5E7EB] dark:border-[#232933] rounded-full flex items-center justify-center overflow-hidden">
              {userProfile?.photoURL ? (
                <img src={userProfile.photoURL} alt="Profile" className="h-full w-full object-cover object-top" />
              ) : (
                <span className="text-3xl font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                  {userProfile?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              )}
              <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer transition-opacity">
                <Camera className="h-6 w-6 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={loading} />
              </label>
            </div>
            <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Click to update</span>
          </div>

          <form onSubmit={handleUpdateProfile} className="flex-grow space-y-4 w-full">
            <div>
              <label className={labelCls}>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Email Address</label>
              <input
                type="email"
                value={userProfile?.email || ''}
                className="w-full px-4 py-2.5 bg-[#F1F5F9] dark:bg-[#0E1116] border border-[#E5E7EB] dark:border-[#232933] rounded-xl text-[#64748B] dark:text-[#6B7280] cursor-not-allowed text-sm"
                disabled
              />
              <p className="text-xs text-[#64748B] dark:text-[#6B7280] mt-1">Email cannot be changed.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Current City / Hub</label>
                <input
                  type="text"
                  placeholder="e.g. Kota, Patna, Delhi, Pune"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Address / Student Area</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near Allen Samyak, Landmark City, Kunhari"
                rows={2}
                className={`${inputCls} resize-none`}
              />
            </div>

            {userProfile?.role === 'contributor' && (
              <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#232933] space-y-4">
                <div className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] uppercase tracking-wider">
                  Provider Business Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Business / Property Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Krishna Residency & Library"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Business Type</label>
                    <input
                      type="text"
                      placeholder="e.g. Boys Hostel, AC Library, Mess"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (name === (userProfile?.name || '') && phone === (userProfile?.phone || '') && businessName === (userProfile?.businessName || '') && businessType === (userProfile?.businessType || '') && city === (userProfile?.city || '') && address === (userProfile?.address || ''))}
              className="px-6 py-2.5 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold rounded-xl text-sm transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loading ? 'Saving Profile...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>

      {/* Appearance / Theme Settings */}
      <div className={cardCls}>
        <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5 flex items-center gap-2.5">
          <Sun size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
          Appearance
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
          Choose between Clean Light, Matte Dark, or match your device automatically.
        </p>
        <div className="inline-grid grid-cols-3 gap-1 p-1 rounded-full bg-[#F1F5F9] dark:bg-[#1C222D] w-full sm:w-auto sm:min-w-[340px]">
          {([
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Monitor },
          ] as const).map(({ id, label, icon: Icon }) => {
            const isActive = theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleThemeChange(id)}
                className={`relative flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0F172A] dark:text-[#F3F4F6]'
                    : 'text-[#64748B] dark:text-[#9CA3AF] hover:text-[#0F172A] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="settings-theme-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-white dark:bg-[#151921] shadow-xs"
                  />
                )}
                <Icon size={15} weight={isActive ? 'fill' : 'duotone'} className="relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Language Preferences */}
      <div className={cardCls}>
        <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-1.5 flex items-center gap-2.5">
          <Translate size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
          Language &amp; reading preferences
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
          Choose the language you are most comfortable reading safety guidelines, legal terms, and help articles in.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLanguage(opt.id)}
                className={`p-4 rounded-xl border transition-colors text-left cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F172A] dark:bg-[#2DD4BF]/10 dark:border-[#2DD4BF] dark:text-[#F3F4F6]'
                    : 'bg-[#F8F9FB] border-[#E5E7EB] text-[#475569] hover:border-[#CBD5E1] dark:bg-[#1C222D] dark:border-[#232933] dark:text-[#9CA3AF] dark:hover:border-[#323B49]'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-0.5">
                  <span className="font-semibold text-sm text-[#0F172A] dark:text-[#F3F4F6]">{opt.nativeName}</span>
                  {isSelected && <span className="text-[10px] font-bold text-[#0F766E] dark:text-[#2DD4BF]">Active</span>}
                </div>
                <span className="text-xs text-[#64748B] dark:text-[#9CA3AF]">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Security Settings */}
      <div className={cardCls}>
        <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-[#0F766E] dark:text-[#2DD4BF]" />
          Security Settings
        </h3>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933]">
            <div>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Login Provider</p>
              <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
                You are logged in using {isGoogleProvider ? 'Google Authentication' : 'Email & Password'}.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              {isGoogleProvider ? 'Google Auth' : 'Email / Password'}
            </span>
          </div>

          {isGoogleProvider ? (
            <div className="p-4 bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] text-xs text-[#475569] dark:text-[#9CA3AF] space-y-1">
              <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Google Account Authentication</p>
              <p className="leading-relaxed">
                Your account is linked to Google (<strong className="text-[#0F172A] dark:text-[#F3F4F6]">{currentUser?.email}</strong>). Your password is managed securely by Google. Use <strong>Continue with Google</strong> to sign in.
              </p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] gap-4">
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Password Reset</p>
                <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Receive an email with a secure link to reset your account password.</p>
              </div>
              <button
                onClick={handlePasswordReset}
                disabled={loading}
                className="px-4 py-2 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold rounded-xl text-xs transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
              >
                Send Reset Email
              </button>
            </div>
          )}
        </div>
      </div>

      {/* App Settings */}
      <div className={cardCls}>
        <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-[#0F766E] dark:text-[#2DD4BF]" />
          App Settings
        </h3>
        <div className="flex items-center justify-between p-4 bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933]">
          <div>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Notifications</p>
            <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">Receive alerts and updates.</p>
          </div>
          <button
            onClick={handleNotificationToggle}
            aria-label="Toggle notifications"
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              notifications ? 'bg-[#0F766E] dark:bg-[#2DD4BF]' : 'bg-[#CBD5E1] dark:bg-[#323B49]'
            }`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-[#0E1116] transition-transform ${notifications ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Admin Settings */}
      {userProfile?.role === 'admin' && (
        <div className={cardCls}>
          <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] mb-2 flex items-center gap-2.5">
            <ShieldCheck size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
            Admin Settings
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9CA3AF] mb-4">
            You have administrator privileges. Access the dashboard to manage users and listings.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center w-full sm:w-auto px-5 py-2.5 bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] rounded-full font-semibold text-sm transition-colors"
          >
            Go to Admin Dashboard <CaretRight size={15} weight="bold" className="ml-1.5" />
          </Link>
        </div>
      )}

      {/* Legal & Information */}
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F3F4F6] flex items-center gap-2.5">
            <Scales size={19} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
            Legal, Privacy &amp; Compliance
          </h3>
          <Link
            to="/legal"
            className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline flex items-center gap-1"
          >
            <span>Open Legal Center</span>
            <ArrowSquareOut size={13} weight="duotone" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {[
            { to: '/privacy', label: 'Privacy Policy', icon: Lock },
            { to: '/terms', label: 'Terms of Service', icon: Scales },
            { to: '/safety', label: 'Safety & Scams', icon: WarningCircle },
            { to: '/legal?tab=grievance', label: 'Grievance Officer', icon: EnvelopeSimple },
          ].map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="p-3 rounded-xl bg-[#F8F9FB] hover:bg-[#F1F5F9] dark:bg-[#1C222D] dark:hover:bg-[#232933] border border-[#E5E7EB] dark:border-[#232933] text-center transition-colors"
            >
              <Icon size={17} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF] mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-[#0F172A] dark:text-[#F3F4F6] block">{label}</span>
            </Link>
          ))}
        </div>

        <div className="space-y-3">
          <details className="group bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] overflow-hidden">
            <summary className="flex items-center justify-between p-4 cursor-pointer text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                Privacy & Personal Data Protection
              </div>
              <CaretRight size={15} weight="bold" className="text-[#64748B] dark:text-[#9CA3AF] group-open:rotate-90 transition-transform" />
            </summary>
            <div className="px-4 pb-4 text-xs text-[#475569] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-[#232933] pt-3 space-y-2 leading-relaxed">
              <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Privacy Commitment – Studolink (studolink.imprince.me)</p>
              <p>Studolink complies with the Indian Information Technology Act, 2000 and DPDP principles.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>We do <strong className="text-[#0F172A] dark:text-[#F3F4F6]">NOT</strong> sell, rent, or trade student mobile numbers, emails, or personal profiles.</li>
                <li>Your credentials and profile are secured via Google Firebase Authentication.</li>
                <li>Optional GPS city detection is only used locally to surface closest coaching zone PGs.</li>
              </ul>
              <div className="pt-1 flex items-center justify-between">
                <span>Contact: <a href="mailto:support@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">support@imprince.me</a></span>
                <Link to="/privacy" className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline">Full Policy &rarr;</Link>
              </div>
            </div>
          </details>

          <details className="group bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] overflow-hidden">
            <summary className="flex items-center justify-between p-4 cursor-pointer text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              <div className="flex items-center gap-2">
                <Scales size={16} weight="duotone" className="text-[#0F766E] dark:text-[#2DD4BF]" />
                Terms of Service & Zero Brokerage Policy
              </div>
              <CaretRight size={15} weight="bold" className="text-[#64748B] dark:text-[#9CA3AF] group-open:rotate-90 transition-transform" />
            </summary>
            <div className="px-4 pb-4 text-xs text-[#475569] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-[#232933] pt-3 space-y-2 leading-relaxed">
              <p className="font-semibold text-[#0F172A] dark:text-[#F3F4F6]">Information Intermediary Guidelines</p>
              <p>Studolink operates as a zero-brokerage digital intermediary under Section 79 of the IT Act, 2000.</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Zero Brokerage:</strong> Never transfer token money to unverified callers.</li>
                <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Physical Verification:</strong> Always inspect rooms and obtain written receipts before paying deposits.</li>
                <li><strong className="text-[#0F172A] dark:text-[#F3F4F6]">Marketplace Items:</strong> Inspect second-hand goods in person before paying.</li>
              </ul>
              <div className="pt-1 flex items-center justify-between">
                <span>Law: Republic of India Jurisdiction</span>
                <Link to="/terms" className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline">Full Terms &rarr;</Link>
              </div>
            </div>
          </details>

          <details className="group bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] overflow-hidden">
            <summary className="flex items-center justify-between p-4 cursor-pointer text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              <div className="flex items-center gap-2">
                <WarningCircle size={16} weight="duotone" className="text-amber-600 dark:text-amber-400" />
                Student Safety, Tele-MANAS & Scam Warning
              </div>
              <CaretRight size={15} weight="bold" className="text-[#64748B] dark:text-[#9CA3AF] group-open:rotate-90 transition-transform" />
            </summary>
            <div className="px-4 pb-4 text-xs text-[#475569] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-[#232933] pt-3 space-y-2 leading-relaxed">
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200">
                <strong className="block mb-1">National 24/7 Toll-Free Emergency Numbers:</strong>
                <p>Tele-MANAS Mental Health Counseling: <strong className="font-mono">14416</strong></p>
                <p>National Emergency Police/Ambulance: <strong className="font-mono">112</strong></p>
              </div>
              <div className="pt-1 flex items-center justify-between">
                <span>Never pay token advance without physical room visit</span>
                <Link to="/safety" className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline">Safety Checklist &rarr;</Link>
              </div>
            </div>
          </details>

          <details className="group bg-[#F8F9FB] dark:bg-[#1C222D] rounded-xl border border-[#E5E7EB] dark:border-[#232933] overflow-hidden">
            <summary className="flex items-center justify-between p-4 cursor-pointer text-sm font-semibold text-[#0F172A] dark:text-[#F3F4F6]">
              <div className="flex items-center gap-2">
                <Code size={16} weight="duotone" className="text-[#64748B] dark:text-[#9CA3AF]" />
                About Studolink & Founder
              </div>
              <CaretRight size={15} weight="bold" className="text-[#64748B] dark:text-[#9CA3AF] group-open:rotate-90 transition-transform" />
            </summary>
            <div className="px-4 pb-4 text-xs text-[#475569] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-[#232933] pt-3 space-y-2 leading-relaxed">
              <p>
                Studolink (<a href="https://studolink.imprince.me" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">studolink.imprince.me</a>) was created by Prince Raj (Prince Kushwaha) to eliminate broker exploitation for Indian aspirants.
              </p>
              <p>
                Official Inquiries: <a href="mailto:Support@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">Support@imprince.me</a> | Tech Issues: <a href="mailto:Developer@imprince.me" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline">Developer@imprince.me</a>
              </p>
            </div>
          </details>
        </div>
      </div>

      {/* Calm Bottom Sign Out Action */}
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium text-[#64748B] hover:text-rose-600 dark:text-[#9CA3AF] dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <SignOut size={16} weight="duotone" />
          <span>Sign out of this device</span>
        </button>
      </div>

      {/* Footer note */}
      <div className="pt-6 border-t border-[#E5E7EB] dark:border-[#232933] text-center pb-8 space-y-1">
        <p className="text-xs text-[#64748B] dark:text-[#9CA3AF]">
          © 2026 Studolink · <a href="https://studolink.imprince.me" target="_blank" rel="noopener noreferrer" className="text-[#0F766E] dark:text-[#2DD4BF] hover:underline font-semibold">studolink.imprince.me</a>
        </p>
        <p className="text-xs text-[#64748B] dark:text-[#6B7280]">
          Developed by Prince Kushwaha · Support: <a href="mailto:Support@imprince.me" className="hover:underline">Support@imprince.me</a>
        </p>
      </div>
    </div>
  );
}
