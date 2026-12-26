import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  Save,
  LogOut,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../api/client';
import { evaluatePasswordStrength } from '../utils/passwordValidation';

function formatDateTime(value) {
  if (!value) return '—';
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminProfile({ adminUser, onAdminUpdated, onLogout, showToast }) {
  const [profile, setProfile] = useState(adminUser || null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Profile form state
  const [fullName, setFullName] = useState(adminUser?.fullName || '');
  const [username, setUsername] = useState(adminUser?.username || '');
  const [email, setEmail] = useState(adminUser?.email || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  const loadLatestProfile = async (silent = false) => {
    if (!silent) setIsLoadingProfile(true);
    try {
      const data = await api.getAdminProfile({
        id: adminUser?.id,
        username: adminUser?.username,
        email: adminUser?.email,
      });
      if (data?.admin) {
        setProfile(data.admin);
        setFullName(data.admin.fullName || '');
        setUsername(data.admin.username || '');
        setEmail(data.admin.email || '');
        onAdminUpdated?.(data.admin);
      }
    } catch {
      // Keep existing local session data if backend is temporarily unreachable
      if (adminUser) {
        setProfile(adminUser);
        setFullName((prev) => prev || adminUser.fullName || '');
        setUsername((prev) => prev || adminUser.username || '');
        setEmail((prev) => prev || adminUser.email || '');
      }
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadLatestProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { passwordRules, passedRuleCount, isStrongPassword, strengthMeta } =
    evaluatePasswordStrength(newPassword);
  const passwordsMatch = Boolean(confirmNewPassword) && newPassword === confirmNewPassword;

  const isPersistentSession = (() => {
    try {
      return Boolean(localStorage.getItem('nandani_admin_auth'));
    } catch {
      return false;
    }
  })();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileFeedback(null);

    const cleanFullName = fullName.trim();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanFullName || !cleanUsername || !cleanEmail) {
      setProfileFeedback({
        type: 'error',
        message: 'Full name, username, and email address are required.',
      });
      return;
    }

    if (cleanUsername.length < 3) {
      setProfileFeedback({
        type: 'error',
        message: 'Username must be at least 3 characters long.',
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      const data = await api.updateAdminProfile({
        id: profile?.id || adminUser?.id,
        currentUsername: profile?.username || adminUser?.username,
        fullName: cleanFullName,
        username: cleanUsername,
        email: cleanEmail,
      });

      if (data?.admin) {
        setProfile(data.admin);
        setFullName(data.admin.fullName || cleanFullName);
        setUsername(data.admin.username || cleanUsername);
        setEmail(data.admin.email || cleanEmail);
        onAdminUpdated?.(data.admin);
      }

      setProfileFeedback({
        type: 'success',
        message: 'Admin profile details updated successfully.',
      });
      showToast?.('Admin profile updated successfully!');
    } catch (err) {
      const message = err.message || 'Could not update profile.';
      setProfileFeedback({ type: 'error', message });
      showToast?.(message, 'error');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'Please enter your current password.',
      });
      return;
    }

    if (!isStrongPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password must satisfy all 5 security requirements below.',
      });
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New passwords do not match.',
      });
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password must be different from your current password.',
      });
      return;
    }

    setIsSavingPassword(true);
    try {
      await api.changeAdminPassword({
        id: profile?.id || adminUser?.id,
        username: profile?.username || adminUser?.username,
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordFeedback({
        type: 'success',
        message: 'Password updated successfully. Use your new password next time you sign in.',
      });
      showToast?.('Admin password updated successfully!');
    } catch (err) {
      const message = err.message || 'Could not update password.';
      setPasswordFeedback({ type: 'error', message });
      showToast?.(message, 'error');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const displayName = profile?.fullName || adminUser?.fullName || 'Nandani Batik Admin';
  const displayUsername = profile?.username || adminUser?.username || 'admin';
  const displayEmail = profile?.email || adminUser?.email || adminUser?.user || '';
  const displayRole = profile?.role || adminUser?.role || 'Administrator';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'NB';

  return (
    <div className="p-3.5 sm:p-6 md:p-8 space-y-5 sm:space-y-6 max-w-5xl mx-auto">
      {/* Top Profile Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-[#0b1a30] text-amber-300 flex items-center justify-center font-serif font-bold text-2xl shadow-sm">
                {initials}
              </div>
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center"
                title="Active Admin Account"
              >
                <Check className="w-3 h-3 text-white stroke-[3]" />
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                  {displayName}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#0b1a30]/8 text-[#0b1a30] border border-[#0b1a30]/15">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  {displayRole}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="font-mono text-slate-700">@{displayUsername}</span>
                {displayEmail && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="truncate">{displayEmail}</span>
                  </>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Last login: {formatDateTime(profile?.lastLoginAt || adminUser?.loginTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Created: {formatDateTime(profile?.createdAt || adminUser?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => loadLatestProfile(false)}
              disabled={isLoadingProfile}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingProfile ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-xs font-semibold text-rose-700 hover:bg-rose-100/80 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Column Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-start">
        {/* Account Details Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Account Information</h3>
                <p className="text-[11px] text-slate-500">
                  Update your display name, login username, and email
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
            {profileFeedback && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                  profileFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {profileFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                )}
                <span>{profileFeedback.message}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nandani Batik Admin"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Username <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="text-slate-400 font-mono text-sm absolute left-3.5 top-1/2 -translate-y-1/2">
                  @
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nandanibathik@gmail.com"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-3 border-t border-slate-100">
              <span className="text-[11px] text-slate-500">
                Role: <strong className="text-slate-700">{displayRole}</strong>
              </span>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1a30] hover:bg-[#162d52] text-white text-xs font-semibold uppercase tracking-wider shadow-xs transition-all cursor-pointer disabled:opacity-60"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-amber-300" />
                    <span>Save Details</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Security & Password Update Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Password &amp; Security</h3>
                <p className="text-[11px] text-slate-500">
                  Change your administrator password with strong validation
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="p-5 space-y-4">
            {passwordFeedback && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                  passwordFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {passwordFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                )}
                <span>{passwordFeedback.message}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Current Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                New Strong Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create new strong password"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 grid grid-cols-5 gap-1">
                    {passwordRules.map((rule, index) => (
                      <span
                        key={rule.id}
                        className={`h-1.5 rounded-full transition-colors ${
                          newPassword.length > 0 && index < passedRuleCount
                            ? strengthMeta.barClass
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                      newPassword.length > 0 ? strengthMeta.textClass : 'text-slate-400'
                    }`}
                  >
                    {newPassword.length > 0 ? strengthMeta.label : 'Required'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {passwordRules.map((rule) => (
                    <div
                      key={rule.id}
                      className={`flex items-center gap-1.5 text-[11px] transition-colors ${
                        rule.met ? 'text-emerald-700 font-medium' : 'text-slate-500'
                      }`}
                    >
                      {rule.met ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        </span>
                      )}
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Confirm New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
              </div>
              {confirmNewPassword.length > 0 && (
                <p
                  className={`flex items-center gap-1.5 text-[11px] font-medium pt-0.5 ${
                    passwordsMatch ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Passwords match</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3.5 h-3.5 shrink-0" />
                      <span>Passwords do not match</span>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="pt-1 flex justify-end border-t border-slate-100">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1a30] hover:bg-[#162d52] text-white text-xs font-semibold uppercase tracking-wider shadow-xs transition-all cursor-pointer disabled:opacity-60"
              >
                {isSavingPassword ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Session & Security Info Bar */}
      <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">
              Session Storage: {isPersistentSession ? 'Remembered on this browser' : 'Temporary browser session'}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Changes made here are saved directly to your Supabase <code className="text-amber-300">admins</code> table.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-slate-400 shrink-0">
          Signed in: {formatDateTime(adminUser?.loginTime || profile?.lastLoginAt)}
        </span>
      </div>
    </div>
  );
}
