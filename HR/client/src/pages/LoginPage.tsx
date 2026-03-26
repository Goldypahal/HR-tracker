// src/pages/LoginPage.tsx
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Bus } from 'lucide-react';
import toast from 'react-hot-toast';
import { setCredentials } from '../store';
import { authApi } from '../api/services';

type Mode = 'passenger' | 'admin';

export default function LoginPage() {
  const dispatch = useDispatch();
  const [mode, setMode] = useState<Mode>('passenger');
  const [phone, setPhone] = useState('');
  const [empId, setEmpId] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    if (phone.length !== 10) { toast.error('Enter a valid 10-digit mobile number'); return; }
    if (mode === 'admin' && !empId.trim()) { toast.error('Enter your Employee ID'); return; }
    setLoading(true);
    try {
      await authApi.sendOtp(`+91${phone}`, mode === 'admin', empId || undefined);
      toast.success('OTP sent! (demo: 123456)');
      setStep('otp');
      // Auto-fill demo OTP
      setTimeout(() => setOtp(['1','2','3','4','5','6']), 400);
    } catch {
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      const { data } = await authApi.verifyOtp(`+91${phone}`, code);
      dispatch(setCredentials(data));
      toast.success('Welcome to HR Bus Tracker!');
    } catch {
      toast.error('Invalid OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const googleSignIn = async () => {
    setLoading(true);
    try {
      // Demo Google sign-in — replace with real Firebase auth
      await authApi.sendOtp('+91-google-demo', false);
      const { data } = await authApi.verifyOtp('+91-google-demo', '123456');
      dispatch(setCredentials(data));
    } catch {
      toast.error('Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (i: number, v: string) => {
    if (!/^\d*$/.test(v)) return;
    const next = [...otp];
    next[i] = v.slice(-1);
    setOtp(next);
    if (v && i < 5) {
      document.getElementById(`otp-${i + 1}`)?.focus();
    }
  };

  const handleOtpKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      document.getElementById(`otp-${i - 1}`)?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-blue-700 flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 flex flex-col items-center justify-center pt-14 pb-8 px-6">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-xl mb-5"
        >
          <Bus className="text-blue-700" size={44} />
        </motion.div>
        <h1 className="text-white text-2xl font-bold">HR Bus Tracker</h1>
        <p className="text-blue-200 text-sm mt-1">Haryana Roadways</p>
      </div>

      {/* Card */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex-1 bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-7 pb-10"
      >
        {/* Mode tabs */}
        <div className="flex gap-2 mb-6">
          {(['passenger', 'admin'] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setStep('phone'); }}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-blue-700 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        {step === 'phone' ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Sign In</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {mode === 'admin' ? 'Admin login with Employee ID + OTP' : 'Enter your mobile number'}
              </p>
            </div>

            {mode === 'admin' && (
              <div>
                <label className="text-xs font-medium text-gray-500 block mb-1">Employee ID</label>
                <input
                  value={empId}
                  onChange={e => setEmpId(e.target.value)}
                  placeholder="e.g. HR-EMP-1234"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1">Mobile Number</label>
              <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                <span className="px-3 py-2.5 bg-gray-50 dark:bg-gray-800 text-sm text-gray-500 border-r border-gray-200 dark:border-gray-700">+91</span>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9XXXXXXXXX"
                  inputMode="numeric"
                  className="flex-1 px-3 py-2.5 bg-white dark:bg-gray-800 text-sm focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-blue-700 text-white font-semibold text-sm disabled:opacity-60 hover:bg-blue-800 transition-colors"
            >
              {loading ? 'Sending OTP…' : 'Send OTP'}
            </button>

            {mode === 'passenger' && (
              <>
                <div className="flex items-center gap-3 my-1">
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                  <span className="text-xs text-gray-400">or</span>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                </div>
                <button
                  onClick={googleSignIn}
                  disabled={loading}
                  className="w-full py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold">G</span>
                  Continue with Google
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Enter OTP</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Sent to +91-{phone} <span className="text-blue-600">(demo: 123456)</span>
              </p>
            </div>

            <div className="flex gap-2 justify-between">
              {otp.map((d, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  value={d}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKey(i, e)}
                  inputMode="numeric"
                  maxLength={1}
                  className="w-12 h-12 text-center text-xl font-bold rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:border-blue-500"
                />
              ))}
            </div>

            <button
              onClick={verifyOtp}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-blue-700 text-white font-semibold text-sm disabled:opacity-60 hover:bg-blue-800 transition-colors"
            >
              {loading ? 'Verifying…' : 'Verify & Sign In'}
            </button>

            <button onClick={() => setStep('phone')} className="w-full text-sm text-blue-600 text-center">
              Change number
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-6">
          By continuing you agree to Haryana Roadways Terms & Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
