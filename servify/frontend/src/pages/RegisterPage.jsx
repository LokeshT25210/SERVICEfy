import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Briefcase,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { CITIES, SERVICE_CATEGORIES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import CaptchaBox from '../components/common/CaptchaBox';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get('role')?.toUpperCase() === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER';

  const { registerAccount, selectedCity } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: selectedCity || 'Vijayawada',
    area: '',
    password: '',
    confirmPassword: '',
    category: 'Plumbing',
    experience: '3',
    hourlyRate: '300',
    bio: '',
    emergency: false,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.';
    if (!captchaAnswer.trim()) next.captcha = 'Please enter the CAPTCHA code.';

    if (role === 'PROVIDER') {
      if (Number(form.experience) < 0 || form.experience === '') {
        next.experience = 'Enter valid experience years.';
      }
      if (Number(form.hourlyRate) < 100) {
        next.hourlyRate = 'Minimum charge is ₹100/hr.';
      }
      if (!form.area.trim()) {
        next.area = 'Enter your primary service area.';
      }
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await registerAccount({ ...form, captchaId, captchaAnswer: captchaAnswer.trim() }, role);
      navigate(role === 'PROVIDER' ? '/provider-dashboard' : '/customer-dashboard');
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          (!err.response
            ? 'Cannot reach Spring Boot backend on port 8080.'
            : 'Registration failed. Please check your details.')
      );
      setCaptchaRefresh((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl glass-panel rounded-3xl p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-display font-extrabold text-2xl text-[#252525]">Join SERVIFY</h1>
          <p className="text-sm text-[#252525]/65">
            Create a Customer account to book services or register as a Verified Professional.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F5F5F5] border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => {
              setRole('CUSTOMER');
              setErrors({});
            }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'CUSTOMER'
                ? 'bg-[#E31E24] text-white shadow-sm'
                : 'text-[#252525]/70 hover:text-[#252525]'
            }`}
          >
            I Need a Service (Customer)
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('PROVIDER');
              setErrors({});
            }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'PROVIDER'
                ? 'bg-[#E31E24] text-white shadow-sm'
                : 'text-[#252525]/70 hover:text-[#252525]'
            }`}
          >
            I Offer Services (Provider)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {apiError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Full Name</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] focus-within:border-[#E31E24]">
                <User className="w-4 h-4 text-[#252525]/45" />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder={role === 'PROVIDER' ? 'Karthik Plumbers' : 'Anusha Reddy'}
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
              {errors.name && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3 h-3" /> {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Phone Number
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] focus-within:border-[#E31E24]">
                <Phone className="w-4 h-4 text-[#252525]/45" />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98480 12345"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
              {errors.phone && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3 h-3" /> {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Email Address
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] focus-within:border-[#E31E24]">
                <Mail className="w-4 h-4 text-[#252525]/45" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#E31E24]">
                  <AlertCircle className="w-3 h-3" /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">City</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                <MapPin className="w-4 h-4 text-[#E31E24]" />
                <select
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className="w-full text-sm bg-transparent focus:outline-none cursor-pointer"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {role === 'PROVIDER' && (
            <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E5E5E5] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white border border-[#E5E5E5]">
                    <Briefcase className="w-3.5 h-3.5 text-[#E31E24]" />
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="w-full text-xs font-semibold bg-transparent focus:outline-none"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Experience (Yrs)</label>
                  <input
                    type="number"
                    min="0"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                  />
                  {errors.experience && (
                    <p className="mt-1 text-[11px] text-[#E31E24]">{errors.experience}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Hourly Charge (₹)</label>
                  <input
                    type="number"
                    min="100"
                    name="hourlyRate"
                    value={form.hourlyRate}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                  />
                  {errors.hourlyRate && (
                    <p className="mt-1 text-[11px] text-[#E31E24]">{errors.hourlyRate}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Service Area / Locality</label>
                  <input
                    type="text"
                    name="area"
                    value={form.area}
                    onChange={handleChange}
                    placeholder="e.g., Benz Circle, Patamata"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                  />
                  {errors.area && <p className="mt-1 text-[11px] text-[#E31E24]">{errors.area}</p>}
                </div>
                <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-[#252525] cursor-pointer">
                  <input
                    type="checkbox"
                    name="emergency"
                    checked={form.emergency}
                    onChange={handleChange}
                    className="accent-[#E31E24]"
                  />
                  Available for 24/7 Emergency Calls
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Bio</label>
                <textarea
                  rows={2}
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Describe your tools, specialties, and certifications..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Password</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] focus-within:border-[#E31E24]">
                <Lock className="w-4 h-4 text-[#252525]/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="text-[#252525]/45 hover:text-[#252525] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#E31E24]">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">
                Confirm Password
              </label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] focus-within:border-[#E31E24]">
                <Lock className="w-4 h-4 text-[#252525]/45" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#E31E24]">{errors.confirmPassword}</p>
              )}
            </div>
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
            <span>
              {submitting
                ? 'Creating Account...'
                : role === 'PROVIDER'
                ? 'Register as Service Provider'
                : 'Create Customer Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#252525]/70">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#E31E24] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
