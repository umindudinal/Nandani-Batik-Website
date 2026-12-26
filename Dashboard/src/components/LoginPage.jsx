import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Key,
  UserPlus,
  Loader2,
  Check,
  X,
} from 'lucide-react';
import { api } from '../api/client';

export default function LoginPage({ onLoginSuccess }) {
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // First-time Admin Registration state (shown only when 0 admins exist in DB)
  const [fullName, setFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await api.getAdminStatus();
        if (!active) return;
        setHasAdmin(Boolean(status.hasAdmin));
        setTableMissing(Boolean(status.tableMissing));
      } catch {
        if (!active) return;
        // Fallback safely to login form if backend is temporarily unreachable
        setHasAdmin(true);
      } finally {
        if (active) setIsCheckingStatus(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistSession = (data, fallbackIdentifier) => {
    const sessionData = {
      user: data.admin?.email || data.admin?.username || fallbackIdentifier,
      username: data.admin?.username || fallbackIdentifier,
      fullName: data.admin?.fullName || 'Administrator',
      role: data.admin?.role || 'Administrator',
      token: data.token || `nb_admin_${Date.now()}`,
      loginTime: new Date().toISOString(),
    };

    if (rememberMe) {
      localStorage.setItem('nandani_admin_auth', JSON.stringify(sessionData));
    } else {
      sessionStorage.setItem('nandani_admin_auth', JSON.stringify(sessionData));
    }
    onLoginSuccess(sessionData);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await api.adminLogin(username.trim(), password);
      persistSession(data, username.trim());
    } catch (err) {
      const message =
        err.name === 'AbortError'
          ? 'Server request timed out. Please verify your Backend connection.'
          : err.message || 'Invalid username or password. Please verify your credentials.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const passwordRules = [
    { id: 'length', label: '8+ characters', met: regPassword.length >= 8 },
    { id: 'upper', label: 'Uppercase (A-Z)', met: /[A-Z]/.test(regPassword) },
    { id: 'lower', label: 'Lowercase (a-z)', met: /[a-z]/.test(regPassword) },
    { id: 'number', label: 'Number (0-9)', met: /[0-9]/.test(regPassword) },
    { id: 'special', label: 'Symbol (!@#$...)', met: /[^A-Za-z0-9]/.test(regPassword) },
  ];
  const passedRuleCount = passwordRules.filter((rule) => rule.met).length;
  const isStrongPassword = passedRuleCount === passwordRules.length;
  const passwordsMatch = Boolean(confirmPassword) && regPassword === confirmPassword;

  const strengthMeta =
    passedRuleCount <= 2
      ? { label: 'Weak', barClass: 'bg-rose-500', textClass: 'text-rose-600' }
      : passedRuleCount === 3
        ? { label: 'Fair', barClass: 'bg-amber-500', textClass: 'text-amber-600' }
        : passedRuleCount === 4
          ? { label: 'Good', barClass: 'bg-sky-500', textClass: 'text-sky-600' }
          : { label: 'Strong', barClass: 'bg-emerald-500', textClass: 'text-emerald-600' };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!isStrongPassword) {
      setError('Please create a strong password meeting all requirements below.');
      return;
    }

    if (regPassword !== confirmPassword) {
      setError('Passwords do not match. Please enter the same password twice.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.registerAdmin({
        fullName: fullName.trim(),
        username: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
      persistSession(data, regEmail.trim() || regUsername.trim());
    } catch (err) {
      const message =
        err.name === 'AbortError'
          ? 'Server request timed out. Please verify your Backend connection.'
          : err.message || 'Could not register admin account.';
      setError(message);
      // If another admin already exists, switch automatically to Login view
      if (message.toLowerCase().includes('already exists')) {
        setHasAdmin(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-linear-to-br from-[#faf8f5] via-[#f8fafc] to-[#eef2f7] flex flex-col justify-center items-center p-4 sm:p-6 text-slate-900 antialiased selection:bg-[#0b1a30] selection:text-white relative overflow-hidden">
      {/* Subtle Light Ambient Accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

      {/* Main Auth Card */}
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-900/5 relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-500/40 bg-white p-0.5 mx-auto shadow-sm">
            <img
              src="/nandani-logo.jpg"
              alt="Nandani Batik Seal"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <span className="inline-block text-[10px] font-mono uppercase tracking-[0.22em] text-amber-800 bg-amber-50 border border-amber-200/70 px-3 py-0.5 rounded-full font-semibold mb-2">
              {isCheckingStatus
                ? 'Operations Portal'
                : hasAdmin
                ? 'Operations Portal'
                : 'First-Time Admin Setup'}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b1a30] tracking-tight">
              {isCheckingStatus
                ? 'Nandani Batik'
                : hasAdmin
                ? 'Nandani Batik'
                : 'Create Master Admin'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {isCheckingStatus
                ? 'Checking admin workspace access...'
                : hasAdmin
                ? 'Sign in to manage sarees, orders & customers'
                : 'No admin account exists in the database yet. Register your admin account to get started.'}
            </p>
          </div>
        </div>

        {/* Supabase admins table missing warning */}
        {tableMissing && !isCheckingStatus && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              The <code className="font-mono font-semibold">admins</code> table was not found in Supabase yet. Run the schema SQL setup in Supabase SQL Editor first.
            </span>
          </div>
        )}

        {/* Error Notification Banner */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-700 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {isCheckingStatus ? (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-[#0b1a30]" />
            <span>Verifying admin configuration...</span>
          </div>
        ) : hasAdmin ? (
          /* NORMAL LOGIN FORM */
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                Admin Username or Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username or email"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-10 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900 transition-colors">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#0b1a30] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-[11px]">Remember this session</span>
              </label>

              <span className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full font-mono font-medium">
                Master Admin
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0b1a30] hover:bg-[#162d52] text-white font-semibold py-3.5 px-4 rounded-full text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 group mt-2"
            >
              {isLoading ? (
                <span className="animate-pulse">Authenticating...</span>
              ) : (
                <>
                  <Key className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* FIRST-TIME ADMIN REGISTRATION FORM (Shown only when DB has 0 admins) */
          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Nandani Batik Admin"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="e.g. admin"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nandanibathik@gmail.com"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-10 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors p-1 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 grid grid-cols-5 gap-1">
                    {passwordRules.map((rule, index) => (
                      <span
                        key={rule.id}
                        className={`h-1.5 rounded-full transition-colors ${
                          regPassword.length > 0 && index < passedRuleCount
                            ? strengthMeta.barClass
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                      regPassword.length > 0 ? strengthMeta.textClass : 'text-slate-400'
                    }`}
                  >
                    {regPassword.length > 0 ? strengthMeta.label : 'Required'}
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

            <div className="space-y-1">
              <label className="block text-slate-700 font-semibold text-[11px] uppercase tracking-wider">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter strong password"
                  className="w-full bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-[#0b1a30] rounded-xl pl-10 pr-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0b1a30]/15 transition-all font-mono"
                />
              </div>
              {confirmPassword.length > 0 && (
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

            <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900 pt-1">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-[#0b1a30] focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-[11px]">Keep me signed in after setup</span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0b1a30] hover:bg-[#162d52] text-white font-semibold py-3.5 px-4 rounded-full text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60 group mt-2"
            >
              {isLoading ? (
                <span className="animate-pulse">Creating Admin Account...</span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-amber-300" />
                  <span>Create Admin & Enter Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
