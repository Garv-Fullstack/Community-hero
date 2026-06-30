// src/components/ProfileSettings.jsx
import React, { useState } from 'react';
import { Lock, User, Phone, Mail, MapPin, Calendar, Key, Check, AlertCircle, ShieldCheck, MessageSquare, RefreshCw } from 'lucide-react';
import { api } from '../backend/api';

export default function ProfileSettings({ currentUser, onProfileUpdated }) {
  const [age, setAge] = useState(currentUser.age || '');
  const [address, setAddress] = useState(currentUser.address || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // OTP Verification states
  const [isMobileVerified, setIsMobileVerified] = useState(currentUser.mobileVerified || false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [otpError, setOtpError] = useState('');
  const [twilioWarning, setTwilioWarning] = useState('');

  const handleSendOTP = async () => {
    if (currentUser?.role === 'Demo') {
      setOtpError('OTP verification is disabled in Demo (view-only) mode.');
      return;
    }
    const mobile = currentUser.mobile?.replace('+91', '').replace(/\D/g, '');
    if (!mobile || mobile.length < 10) {
      setOtpError('No valid mobile number found on your profile.');
      return;
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpCode(code);
    setOtpSending(true);
    setOtpError('');
    setOtpMessage('');

    try {
      const res = await api.sendSMSOTP(mobile, code);
      if (res?.success) {
        setOtpSent(true);
        if (res?.gateway === 'twilio') {
          setOtpMessage('OTP sent via SMS! Check your phone messages.');
        } else {
          // No Twilio configured — simulator mode
          setOtpMessage('Simulator mode: OTP sent to server console.');
        }
      } else {
        setOtpMessage('');
        setOtpError(res?.error || 'Failed to send OTP. Please try again.');
        setOtpSent(false);
      }
    } catch (e) {
      console.error(e);
      setOtpMessage('');
      setOtpError('Backend unreachable. Is the server running on port 5000?');
      setOtpSent(false);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOTP = () => {
    if (!otpInput.trim()) {
      setOtpError('Please enter the OTP code.');
      return;
    }
    if (otpInput.trim() === otpCode) {
      setIsMobileVerified(true);
      setOtpMessage('');
      setOtpError('');
      setOtpSent(false);
      setOtpInput('');
      // Persist verification in the user profile
      api.updateProfile({ mobileVerified: true }).catch(() => {});
    } else {
      setOtpError('Incorrect OTP. Please try again.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (currentUser?.role === 'Demo') {
      setError('Profile changes are disabled in Demo (view-only) mode.');
      return;
    }
    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      setSaving(true);
      const updatedUser = await api.updateProfile({ age, address, ...(password ? { password } : {}) });
      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => { setSuccess(false); onProfileUpdated(updatedUser); }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const ReadOnlyField = ({ icon: Icon, label, value }) => (
    <div>
      <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
        <Icon size={12} className="text-slate-400" />
        {label}
        <span className="ml-auto flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-100">
          <Lock size={9} /> Read-only
        </span>
      </label>
      <div className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-semibold cursor-not-allowed">
        {value || '—'}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
        <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-slate-200 shrink-0">
          <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{currentUser.name}</h2>
          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold mt-0.5 ${
            currentUser.role === 'Community' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {currentUser.role}
          </span>
        </div>
      </div>

      {/* Success / Error */}
      {success && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-bold">
          <Check size={16} /> Profile updated successfully!
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-bold">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Read-only fields */}
        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Identity (Cannot be changed)</p>
        <ReadOnlyField icon={User} label="Full Name" value={currentUser.name} />
        <ReadOnlyField icon={Mail} label="Email Address" value={currentUser.email} />

        {/* Mobile with Verification */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
            <Phone size={12} className="text-slate-400" />
            Mobile Number
            {isMobileVerified ? (
              <span className="ml-auto flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <ShieldCheck size={9} /> Verified
              </span>
            ) : (
              <span className="ml-auto flex items-center gap-0.5 text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md border border-orange-100">
                <AlertCircle size={9} /> Unverified
              </span>
            )}
          </label>
          <div className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-semibold cursor-not-allowed">
            {currentUser.mobile || '—'}
          </div>
        </div>

        {/* OTP Verification Section */}
        {!isMobileVerified && currentUser.role !== 'Community' && (
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-blue-600 shrink-0" />
              <p className="text-xs font-black text-blue-800 uppercase tracking-wide">Verify Your Mobile Number</p>
            </div>
            <p className="text-xs text-blue-700 font-medium leading-relaxed">
              An OTP will be sent to <strong>{currentUser.mobile}</strong>. Verifying your mobile helps secure your account.
            </p>

            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOTP}
                disabled={otpSending}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60"
              >
                <MessageSquare size={13} />
                {otpSending ? 'Sending OTP...' : 'Send OTP to My Mobile'}
              </button>
            ) : (
              <div className="space-y-2">
                {/* OTP status message */}
                {otpMessage && (
                  <p className="text-xs font-bold text-blue-700 leading-relaxed">{otpMessage}</p>
                )}

                {/* Twilio Trial Warning */}
                {twilioWarning && (
                  <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="text-amber-500 text-sm shrink-0">⚠️</span>
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-amber-800 uppercase mb-0.5">Twilio Trial Restriction</p>
                        <p className="text-[11px] text-amber-700 font-semibold leading-relaxed break-words">
                          {twilioWarning}
                        </p>
                        <p className="text-[11px] text-amber-600 font-medium mt-1.5">
                          🔧 Verify this number at:{' '}
                          <a
                            href="https://www.twilio.com/user/account/phone-numbers/verified"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold underline text-amber-900 hover:text-amber-950"
                          >
                            twilio.com/user/account/phone-numbers/verified
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* OTP Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').substring(0, 6))}
                    className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-400 font-mono font-bold tracking-widest text-center"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOTP}
                    className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
                  >
                    Verify
                  </button>
                </div>

                {/* Resend */}
                <button
                  type="button"
                  onClick={() => { setOtpSent(false); setOtpInput(''); setOtpMessage(''); setTwilioWarning(''); }}
                  className="flex items-center gap-1 text-[11px] text-blue-500 hover:text-blue-700 font-semibold"
                >
                  <RefreshCw size={11} /> Resend OTP
                </button>
              </div>
            )}

            {/* OTP error */}
            {otpError && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold">
                <AlertCircle size={12} /> {otpError}
              </div>
            )}
          </div>
        )}

        {/* Verified badge */}
        {isMobileVerified && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold">
            <ShieldCheck size={14} /> Mobile number verified! Your account is fully secured.
          </div>
        )}

        <hr className="border-slate-100" />

        {/* Editable fields */}
        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Editable Details</p>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
            <Calendar size={12} className="text-slate-400" /> Age
          </label>
          <input type="number" value={age} onChange={e => setAge(e.target.value)} min="10" max="100"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
            placeholder="e.g. 26" />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
            <MapPin size={12} className="text-slate-400" /> Residential Address
          </label>
          <input type="text" value={address} onChange={e => setAddress(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
            placeholder="e.g. Ward 5, Annapurna Road, Indore" />
        </div>

        <hr className="border-slate-100" />
        <p className="text-xs font-black uppercase text-slate-400 tracking-wider">Change Password (optional)</p>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
            <Key size={12} className="text-slate-400" /> New Password
          </label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
            placeholder="Leave blank to keep current password" />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-black uppercase text-slate-500 mb-1.5">
            <Key size={12} className="text-slate-400" /> Confirm Password
          </label>
          <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 font-semibold"
            placeholder="Re-enter new password" />
        </div>

        <button type="submit" disabled={saving}
          className="w-full px-5 py-3 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition-colors disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
