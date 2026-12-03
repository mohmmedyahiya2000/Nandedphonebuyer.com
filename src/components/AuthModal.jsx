import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  Smartphone,
  Mail,
  KeyRound,
  UserPlus,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../utils/api';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, authModalReason, completeLogin, catalog, showToast } = useApp();
  const [tab, setTab] = useState('otp'); // 'otp' | 'password' | 'register' | 'forgot'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSettings, setOtpSettings] = useState({
    mode: 'fast2sms',
    channel: 'sms',
    configured: false,
    otpLength: 6,
    expiryMinutes: 10,
    resendCooldownSeconds: 30,
    requireOtpOnSignup: true,
  });
  const [cooldown, setCooldown] = useState(0);

  // Live OTP Login state
  const [phone, setPhone] = useState('');
  const [emailOtpLogin, setEmailOtpLogin] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [locality, setLocality] = useState('Vazirabad');

  // Password login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Signup + Verification OTP state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regLocality, setRegLocality] = useState('Vazirabad');
  const [regOtpStep, setRegOtpStep] = useState(false);
  const [regOtp, setRegOtp] = useState('');

  // Forgot Password state
  const [fpIdentifier, setFpIdentifier] = useState('');
  const [fpStep, setFpStep] = useState(1); // 1: enter phone/ID, 2: enter OTP + new password
  const [fpPhone, setFpPhone] = useState('');
  const [fpEmail, setFpEmail] = useState('');
  const [fpMaskedTarget, setFpMaskedTarget] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpConfirmPassword, setFpConfirmPassword] = useState('');

  useEffect(() => {
    if (!authModalOpen) return;
    setTab('otp');
    setError('');
    setOtpSent(false);
    setRegOtpStep(false);
    setFpStep(1);
    apiRequest('/api/auth/otp-settings')
      .then((res) => setOtpSettings(res))
      .catch(() => {});
  }, [authModalOpen]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!authModalOpen) return null;

  const isEmailChannel = otpSettings.channel === 'email';
  const otpLen = otpSettings.otpLength || 6;

  function switchTab(nextTab) {
    setTab(nextTab);
    setError('');
  }

  async function handleSendOtp(e) {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/send-otp', {
        method: 'POST',
        body: isEmailChannel ? { email: emailOtpLogin } : { phone },
      });
      setOtpSent(true);
      setIsNewCustomer(res.isNewCustomer);
      setCooldown(res.resendCooldownSeconds || otpSettings.resendCooldownSeconds || 30);
      showToast(res.message, 'info');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const locObj = catalog.localities.find((l) => l.name === locality);
      const res = await apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        body: {
          phone,
          email: isEmailChannel ? emailOtpLogin : undefined,
          otp,
          name: isNewCustomer ? name : undefined,
          locality,
          pincode: locObj?.pincode || '431601',
        },
      });
      completeLogin(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { identifier, password },
      });
      completeLogin(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e) {
    if (e) e.preventDefault();
    setError('');
    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const locObj = catalog.localities.find((l) => l.name === regLocality);
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          name: regName,
          phone: regPhone,
          email: regEmail,
          password: regPassword,
          locality: regLocality,
          pincode: locObj?.pincode || '431601',
        },
      });
      if (res.requiresOtp) {
        setRegOtpStep(true);
        setRegOtp('');
        setCooldown(res.resendCooldownSeconds || otpSettings.resendCooldownSeconds || 30);
        showToast(res.message, 'info');
      } else {
        completeLogin(res.token, res.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifySignupOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const locObj = catalog.localities.find((l) => l.name === regLocality);
      const res = await apiRequest('/api/auth/signup/verify-otp', {
        method: 'POST',
        body: {
          phone: regPhone,
          email: regEmail,
          otp: regOtp,
          name: regName,
          password: regPassword,
          locality: regLocality,
          pincode: locObj?.pincode || '431601',
        },
      });
      completeLogin(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotSendOtp(e) {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/forgot-password/send-otp', {
        method: 'POST',
        body: { identifier: fpIdentifier },
      });
      setFpPhone(res.phone);
      setFpEmail(res.email || '');
      setFpMaskedTarget(res.maskedTarget);
      setFpStep(2);
      setCooldown(res.resendCooldownSeconds || otpSettings.resendCooldownSeconds || 30);
      showToast(res.message, 'info');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotReset(e) {
    e.preventDefault();
    setError('');
    if (fpNewPassword !== fpConfirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/forgot-password/reset', {
        method: 'POST',
        body: {
          phone: fpPhone,
          email: fpEmail,
          otp: fpOtp,
          newPassword: fpNewPassword,
        },
      });
      showToast('Password reset! You are now logged in.', 'success');
      completeLogin(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 max-h-[94vh] flex flex-col">
        <div className="cashify-gradient p-6 text-white relative shrink-0">
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute right-4 top-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-400/20 text-brand-200 text-xs font-semibold mb-2">
            <Lock className="w-3.5 h-3.5" /> Nanded Customer Account
          </div>
          <h3 className="font-display text-xl font-bold">
            {tab === 'forgot'
              ? 'Reset Your Password'
              : authModalReason
              ? 'Login to Reveal Exact Offer Price'
              : 'Welcome to Nanded Phone Buyer'}
          </h3>
          <p className="text-xs text-teal-100/90 mt-1">
            {tab === 'forgot'
              ? `Verify via live ${isEmailChannel ? 'Email' : 'SMS'} OTP to set a new password.`
              : authModalReason || 'Live OTP-verified Customer ID • Track pickup status & payouts'}
          </p>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Tabs */}
          {tab !== 'forgot' && (
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl mb-5 text-xs font-semibold">
              <button
                onClick={() => switchTab('otp')}
                className={`py-2 rounded-lg transition ${tab === 'otp' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
              >
                {isEmailChannel ? 'Email OTP' : 'Mobile OTP'}
              </button>
              <button
                onClick={() => switchTab('password')}
                className={`py-2 rounded-lg transition ${tab === 'password' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
              >
                Password
              </button>
              <button
                onClick={() => switchTab('register')}
                className={`py-2 rounded-lg transition ${tab === 'register' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
              >
                New Signup
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* TAB 1: LIVE OTP LOGIN */}
          {tab === 'otp' && !otpSent && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {isEmailChannel ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={emailOtpLogin}
                    onChange={(e) => setEmailOtpLogin(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-500 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nanded Mobile Number (+91)
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 10-digit mobile number"
                      className="flex-1 px-3.5 py-2.5 rounded-r-xl border border-slate-200 focus:outline-none focus:border-brand-500 text-sm"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isEmailChannel ? <Mail className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                {loading ? 'Sending Live OTP...' : `Send ${otpLen}-Digit Live OTP`}
              </button>
            </form>
          )}

          {tab === 'otp' && otpSent && (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900">
                Live {otpLen}-digit verification OTP sent to{' '}
                <strong>{isEmailChannel ? emailOtpLogin : `+91 ${phone}`}</strong>.
              </div>

              {isNewCustomer && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aditya Patil"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  {isEmailChannel && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        10-Digit Nanded Mobile (for pickup)
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="98XXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nanded Area</label>
                    <select
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                    >
                      {catalog.localities.map((l) => (
                        <option key={l.id} value={l.name}>
                          {l.name} ({l.pincode})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Enter {otpLen}-Digit OTP</label>
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => handleSendOtp()}
                    className="text-[11px] font-bold text-brand-700 disabled:text-slate-400 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={otpLen}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder={`Enter ${otpLen}-digit OTP`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Change
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm hover:opacity-95"
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: PASSWORD LOGIN */}
          {tab === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number / Customer ID / Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter mobile, Customer ID, or email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setFpIdentifier(identifier);
                      setFpStep(1);
                      setFpOtp('');
                      setFpNewPassword('');
                      setFpConfirmPassword('');
                      switchTab('forgot');
                    }}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? 'Logging in...' : 'Login to Account'}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FLOW */}
          {tab === 'forgot' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => switchTab('password')}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Password Login
              </button>

              {fpStep === 1 ? (
                <form onSubmit={handleForgotSendOtp} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Registered Mobile Number, Customer ID, or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={fpIdentifier}
                      onChange={(e) => setFpIdentifier(e.target.value)}
                      placeholder="e.g. 98XXXXXXXX or CUST-ND-1001"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm"
                  >
                    {loading ? 'Sending Reset OTP...' : 'Send Live Reset OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotReset} className="space-y-3">
                  <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900">
                    Live {otpLen}-digit reset OTP sent to <strong>{fpMaskedTarget}</strong>.
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">Enter {otpLen}-Digit OTP</label>
                      <button
                        type="button"
                        disabled={cooldown > 0 || loading}
                        onClick={() => handleForgotSendOtp()}
                        className="text-[11px] font-bold text-brand-700 disabled:text-slate-400"
                      >
                        {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={otpLen}
                      value={fpOtp}
                      onChange={(e) => setFpOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder={`Enter ${otpLen}-digit OTP`}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tracking-widest"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={fpNewPassword}
                      onChange={(e) => setFpNewPassword(e.target.value)}
                      placeholder="Min 4 characters"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={fpConfirmPassword}
                      onChange={(e) => setFpConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {loading ? 'Updating Password...' : 'Reset Password & Login'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: NEW SIGNUP + POST-SIGNUP LIVE OTP VERIFICATION */}
          {tab === 'register' && !regOtpStep && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Omkar Deshpande"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">10-Digit Mobile *</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email {isEmailChannel ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="email"
                    required={isEmailChannel}
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nanded Locality</label>
                <select
                  value={regLocality}
                  onChange={(e) => setRegLocality(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  {catalog.localities.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name} ({l.pincode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Create Password *</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 4 chars"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                {loading
                  ? 'Sending Live OTP...'
                  : otpSettings.requireOtpOnSignup
                  ? 'Sign Up & Verify Live OTP'
                  : 'Create Customer ID'}
              </button>
            </form>
          )}

          {tab === 'register' && regOtpStep && (
            <form onSubmit={handleVerifySignupOtp} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-xs text-brand-900">
                <div className="font-bold mb-0.5">Verify Your Account After Signup</div>
                Live {otpLen}-digit verification OTP sent to{' '}
                <strong>{isEmailChannel ? regEmail : `+91 ${regPhone}`}</strong>.
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Enter {otpLen}-Digit Verification OTP</label>
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={() => handleRegisterSubmit()}
                    className="text-[11px] font-bold text-brand-700 disabled:text-slate-400 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={otpLen}
                  value={regOtp}
                  onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder={`Enter ${otpLen}-digit OTP`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRegOtpStep(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Edit Details
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm"
                >
                  {loading ? 'Activating ID...' : 'Verify OTP & Activate Account'}
                </button>
              </div>
            </form>
          )}

          {tab !== 'forgot' && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
              <span>Real-Time Verified OTP • Nanded City Doorstep Service</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
