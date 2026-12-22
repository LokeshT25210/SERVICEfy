import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import CaptchaBox from '../components/common/CaptchaBox';

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'anusha@servify.in', password: 'Password@123' },
  { label: 'Provider', email: 'ramesh@servify.in', password: 'Password@123' },
  { label: 'Admin', email: 'admin@servify.in', password: 'Password@123' },
];

export default function LoginPage() {
  const { requestLoginOtp, verifyLoginOtp } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1); // 1 = credentials + CAPTCHA, 2 = Email OTP
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [captchaId, setCaptchaId] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);

  const [otp, setOtp] = useState('');
  const [otpInfo, setOtpInfo] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    if (step !== 2 || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [step, secondsLeft]);

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setErrors({});
    setApiError('');
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setApiError('');
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!captchaAnswer.trim()) {
      nextErrors.captcha = 'Please enter the CAPTCHA code.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestLoginOtp({
        email: email.trim(),
        password,
        captchaId,
        captchaAnswer: captchaAnswer.trim(),
      });
      setOtpInfo(res);
      setSecondsLeft(res.expiresInSeconds || 300);
      setOtp('');
      setStep(2);
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          (!err.response
            ? 'Cannot reach Spring Boot backend on port 8080.'
            : 'Verification failed. Please check credentials and CAPTCHA.')
      );
      setCaptchaRefresh((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setApiError('');
    if (otp.trim().length !== 6) {
      setErrors({ otp: 'Enter the 6-digit verification code sent to your email.' });
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await verifyLoginOtp({
        email: email.trim(),
        otp: otp.trim(),
      });
      const redirectFrom = location.state?.from;
      if (redirectFrom && redirectFrom !== '/login') {
        navigate(redirectFrom, { replace: true });
      } else if (loggedUser.role === 'ROLE_ADMIN') {
        navigate('/admin-dashboard', { replace: true });
      } else if (loggedUser.role === 'ROLE_PROVIDER') {
        navigate('/provider-dashboard', { replace: true });
      } else {
        navigate('/customer-dashboard', { replace: true });
      }
    } catch (err) {
      setApiError(
        err.response?.data?.message || 'Invalid or expired email OTP code.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            CAPTCHA + Email OTP Protected Sign In
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#252525]">
            {step === 1 ? 'Welcome Back' : 'Verify Email OTP'}
          </h1>
          <p className="text-sm text-[#252525]/65">
            {step === 1
              ? 'Enter your credentials and CAPTCHA to receive an email verification OTP.'
              : `Enter the 6-digit OTP sent to ${otpInfo?.email || email}.`}
          </p>
        </div>

        {step === 1 && (
          <div className="rounded-2xl bg-[#F5F5F5] border border-[#E5E5E5] p-2.5 space-y-1.5">
            <p className="text-[11px] font-bold text-[#252525]/60 text-center">
              Quick Fill Seeded MySQL Account (Password: Password@123)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="py-1.5 rounded-xl bg-white border border-[#E5E5E5] hover:border-[#E31E24] text-xs font-bold text-[#252525] cursor-pointer"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {apiError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        {forgotSent && step === 1 && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
            Password reset link queued for <strong>{email || 'your email'}</strong>.
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4" noValidate>
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                Email Address
              </label>
              <div
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border ${
                  errors.email
                    ? 'border-[#E31E24]'
                    : 'border-[#E5E5E5] focus-within:border-[#E31E24]'
                }`}
              >
                <Mail className="w-4 h-4 text-[#252525]/45" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@example.com"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#252525]">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotSent(true)}
                  className="text-xs font-semibold text-[#E31E24] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border ${
                  errors.password
                    ? 'border-[#E31E24]'
                    : 'border-[#E5E5E5] focus-within:border-[#E31E24]'
                }`}
              >
                <Lock className="w-4 h-4 text-[#252525]/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="••••••••"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="text-[#252525]/45 hover:text-[#252525] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.password}
                </p>
              )}
            </div>

            <CaptchaBox
              value={captchaAnswer}
              onChange={(val) => {
                setCaptchaAnswer(val);
                if (errors.captcha) setErrors((prev) => ({ ...prev, captcha: '' }));
              }}
              onChallengeLoad={setCaptchaId}
              refreshKey={captchaRefresh}
              error={errors.captcha}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold servify-red-glow transition-all disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Sending Email OTP...' : 'Verify & Send Email OTP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Credentials &amp; CAPTCHA Verified
              </p>
              <p>
                A 6-digit OTP was issued to <strong>{otpInfo?.email}</strong> (expires in{' '}
                <strong>{formatTimer(secondsLeft)}</strong>).
              </p>
              {otpInfo?.devOtp && (
                <p className="mt-1.5 pt-1.5 border-t border-emerald-200 text-[#252525]">
                  Local Dev Email Preview OTP:{' '}
                  <strong className="font-mono text-sm tracking-widest text-[#E31E24]">
                    {otpInfo.devOtp}
                  </strong>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1.5">
                6-Digit Email OTP
              </label>
              <div
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-white border ${
                  errors.otp
                    ? 'border-[#E31E24]'
                    : 'border-[#E5E5E5] focus-within:border-[#E31E24]'
                }`}
              >
                <KeyRound className="w-4 h-4 text-[#E31E24]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ''));
                    setErrors((prev) => ({ ...prev, otp: '' }));
                  }}
                  placeholder="Enter 6-digit OTP"
                  className="w-full text-base font-mono font-bold tracking-[0.35em] bg-transparent focus:outline-none"
                />
              </div>
              {errors.otp && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.otp}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold servify-red-glow transition-all disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Verifying OTP...' : 'Verify Email & Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setApiError('');
                setErrors({});
                setCaptchaRefresh((k) => k + 1);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#252525]/70 hover:text-[#E31E24] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back / Request Fresh OTP
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[#252525]/70">
          New to SERVIFY?{' '}
          <Link to="/register" className="font-bold text-[#E31E24] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
