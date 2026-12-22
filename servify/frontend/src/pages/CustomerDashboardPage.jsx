import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Flag, MapPin, Star, X, XCircle } from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';

const STATUS_STYLE = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
};

const FILTER_TABS = ['ALL', 'PENDING', 'ACCEPTED', 'COMPLETED', 'CANCELLED'];

export default function CustomerDashboardPage() {
  const {
    user,
    selectedCity,
    bookings,
    updateBookingStatus,
    addReview,
    submitComplaint,
    updateUserProfile,
  } = useApp();

  const [tab, setTab] = useState('bookings');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [reviewModal, setReviewModal] = useState(null);
  const [complaintModal, setComplaintModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [complaintSubject, setComplaintSubject] = useState('');
  const [profileName, setProfileName] = useState(user?.name || 'Anusha Reddy');
  const [profileCity, setProfileCity] = useState(user?.city || selectedCity || 'Vijayawada');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '+91 98480 12345');
  const [savedNotice, setSavedNotice] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileCity(user.city || selectedCity || 'Vijayawada');
      setProfilePhone(user.phone || '');
    }
  }, [user, selectedCity]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    setActionError('');
    try {
      await addReview({ providerId: reviewModal.providerId, rating, comment });
      setReviewModal(null);
      setComment('');
      setRating(5);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not publish review.');
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!complaintModal || !complaintSubject.trim()) return;
    setActionError('');
    try {
      await submitComplaint({
        providerName: complaintModal.providerName,
        subject: complaintSubject,
      });
      setComplaintModal(null);
      setComplaintSubject('');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not submit complaint.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setActionError('');
    try {
      await updateUserProfile({ name: profileName, city: profileCity, phone: profilePhone });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not save profile changes.');
    }
  };

  const visibleBookings =
    statusFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <div className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] text-xs font-bold">
            Customer Portal
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#252525] mt-2">
            Hello, {profileName}!
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Active City: <strong>{profileCity}</strong> • Track appointments, leave reviews, or
            report issues.
          </p>
        </div>
        <Link
          to="/search"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold servify-red-glow"
        >
          Book New Service
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: bookings.length },
          { label: 'Pending', value: bookings.filter((b) => b.status === 'PENDING').length },
          {
            label: 'Upcoming / Accepted',
            value: bookings.filter((b) => b.status === 'ACCEPTED').length,
          },
          { label: 'Completed', value: bookings.filter((b) => b.status === 'COMPLETED').length },
        ].map((s) => (
          <div key={s.label} className="glass-panel rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#252525]/65">{s.label}</p>
            <p className="font-display font-extrabold text-2xl text-[#252525] mt-2">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
              tab === 'bookings' ? 'bg-[#E31E24] text-white' : 'bg-white text-[#252525]'
            }`}
          >
            My Bookings &amp; History
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
              tab === 'profile' ? 'bg-[#E31E24] text-white' : 'bg-white text-[#252525]'
            }`}
          >
            Profile Settings
          </button>
        </div>

        {tab === 'bookings' && (
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                  statusFilter === f
                    ? 'bg-[#252525] text-white'
                    : 'bg-white text-[#252525]/70 border border-[#E5E5E5]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
          {actionError}
        </div>
      )}

      {tab === 'bookings' ? (
        <div className="space-y-4">
          {visibleBookings.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-[#252525]/65">
              No {statusFilter === 'ALL' ? '' : statusFilter.toLowerCase()} bookings found.
            </div>
          ) : (
            visibleBookings.map((b) => (
              <div
                key={b.id}
                className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#E31E24]">{b.id}</span>
                    <span className="font-display font-bold text-base text-[#252525]">
                      {b.serviceTitle}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                        STATUS_STYLE[b.status] || STATUS_STYLE.PENDING
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#252525]/75">
                    Provider: <strong>{b.providerName}</strong> ({b.category}) • ₹{b.price}
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs text-[#252525]/60 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#E31E24]" /> {b.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#E31E24]" /> {b.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#E31E24]" /> {b.address}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'CANCELLED')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-red-50 border border-red-200 text-xs font-bold text-[#E31E24] hover:bg-red-100 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                  {b.status === 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => setReviewModal(b)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#252525] text-white text-xs font-bold hover:bg-black cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-400" /> Leave Review
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setComplaintModal(b)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white border border-[#E5E5E5] text-xs font-semibold text-[#252525] hover:border-[#E31E24] cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5 text-[#E31E24]" /> Report Issue
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 max-w-lg space-y-4">
          <h2 className="font-display font-bold text-lg text-[#252525]">Profile Settings</h2>
          {savedNotice && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Profile &amp; default city updated across SERVIFY!
            </div>
          )}
          <div>
            <label className="block text-xs font-bold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Phone Number</label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Default City</label>
            <select
              value={profileCity}
              onChange={(e) => setProfileCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      )}

      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 bg-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <h3 className="font-display font-bold text-base">
                Rate {reviewModal.providerName}
              </h3>
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="p-1 text-[#252525]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with punctuality, pricing, and quality..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}

      {complaintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 bg-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <h3 className="font-display font-bold text-base">
                Report Issue ({complaintModal.id})
              </h3>
              <button
                type="button"
                onClick={() => setComplaintModal(null)}
                className="p-1 text-[#252525]/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleComplaintSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-[#252525]/70">
                Provider: <strong>{complaintModal.providerName}</strong>
              </p>
              <textarea
                rows={3}
                required
                value={complaintSubject}
                onChange={(e) => setComplaintSubject(e.target.value)}
                placeholder="Describe the issue (e.g., delayed arrival or unexpected extra fee)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
              >
                Submit Complaint to Admin
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
