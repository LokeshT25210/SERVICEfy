import { useEffect, useState } from 'react';
import { Camera, Check, CheckCircle2, IndianRupee, Plus, Star, X } from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function ProviderDashboardPage() {
  const {
    user,
    providers,
    bookings,
    updateBookingStatus,
    reviews,
    toggleProviderAvailability,
    addProviderService,
    uploadProviderPhoto,
    updateProviderProfile,
  } = useApp();

  const activeProvider = providers.find((p) => p.id === user?.providerId) || providers[0];

  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState('350');
  const [newDuration, setNewDuration] = useState('1 hr');

  const [editProfile, setEditProfile] = useState({
    name: activeProvider.name,
    hourlyRate: activeProvider.hourlyRate,
    experience: activeProvider.experience,
    city: activeProvider.city,
    area: activeProvider.area,
    bio: activeProvider.bio,
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (activeProvider) {
      setEditProfile({
        name: activeProvider.name,
        hourlyRate: activeProvider.hourlyRate,
        experience: activeProvider.experience,
        city: activeProvider.city,
        area: activeProvider.area,
        bio: activeProvider.bio,
      });
    }
  }, [activeProvider?.id]);

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;
  const acceptedCount = bookings.filter((b) => b.status === 'ACCEPTED').length;
  const earnings = bookings
    .filter((b) => b.status === 'COMPLETED' || b.status === 'ACCEPTED')
    .reduce((sum, b) => sum + Number(b.price || 0), 0);

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || Number(newPrice) < 50) return;
    setErrorMsg('');
    try {
      await addProviderService(activeProvider.id, {
        title: newTitle.trim(),
        price: Number(newPrice),
        duration: newDuration,
      });
      setNewTitle('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not add service.');
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorMsg('');
    try {
      await uploadProviderPhoto(activeProvider.id, file);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await updateProviderProfile(activeProvider.id, editProfile);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not update profile.');
    }
  };

  const providerReviews = reviews.filter((r) => r.providerId === activeProvider.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <div className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={activeProvider.image}
              alt={activeProvider.name}
              className="w-16 h-16 rounded-2xl object-cover border border-[#E5E5E5]"
            />
            <label
              title="Upload profile picture"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#E31E24] text-white flex items-center justify-center shadow cursor-pointer hover:bg-[#C4161C]"
            >
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          </div>
          <div>
            <span className="px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] text-xs font-bold">
              Service Provider Portal
            </span>
            <h1 className="font-display font-extrabold text-2xl text-[#252525] mt-1.5">
              {activeProvider.name}
            </h1>
            <p className="text-xs text-[#252525]/70">
              {activeProvider.category} • {activeProvider.area}, {activeProvider.city} •{' '}
              {activeProvider.verified ? 'Verified Pro ✓' : 'Verification Pending'}
              {uploadingPhoto && ' • Uploading photo...'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleProviderAvailability(activeProvider.id)}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
            activeProvider.available
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-200 text-[#252525]'
          }`}
        >
          {activeProvider.available ? '● Available for Bookings' : '○ Currently Unavailable'}
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: bookings.length },
          { label: 'Pending Requests', value: pendingCount },
          { label: 'Accepted Bookings', value: acceptedCount },
          {
            label: 'Estimated Earnings',
            value: (
              <span className="inline-flex items-center">
                <IndianRupee className="w-5 h-5" />
                {earnings}
              </span>
            ),
          },
        ].map((k) => (
          <div key={k.label} className="glass-panel rounded-2xl p-5">
            <p className="text-xs font-semibold text-[#252525]/65">{k.label}</p>
            <p className="font-display font-extrabold text-2xl text-[#252525] mt-2">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Customer Requests */}
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#252525]">
              Customer Booking Requests
            </h2>

            {bookings.length === 0 ? (
              <p className="text-xs text-[#252525]/60">No booking requests assigned yet.</p>
            ) : (
              <div className="divide-y divide-[#E5E5E5]">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#E31E24]">{b.id}</span>
                        <span className="font-bold text-sm text-[#252525]">{b.serviceTitle}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F5] text-[11px] font-bold">
                          {b.status}
                        </span>
                        {b.emergency && (
                          <span className="px-2 py-0.5 rounded-full bg-[#E31E24] text-white text-[10px] font-bold">
                            URGENT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#252525]/70 mt-1">
                        Customer: <strong>{b.customerName}</strong> • {b.date} at {b.time} •{' '}
                        {b.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {b.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBookingStatus(b.id, 'REJECTED')}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-[#E31E24] text-xs font-bold hover:bg-red-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                      {b.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'COMPLETED')}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#252525] text-white text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Edit Provider Profile */}
          <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#252525]">
              Update Business Profile
            </h2>
            {profileSaved && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Profile saved to MySQL!
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Business / Display Name</label>
                <input
                  type="text"
                  value={editProfile.name}
                  onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Hourly Charge (₹)</label>
                <input
                  type="number"
                  min="100"
                  value={editProfile.hourlyRate}
                  onChange={(e) => setEditProfile({ ...editProfile, hourlyRate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Experience (Yrs)</label>
                <input
                  type="number"
                  min="0"
                  value={editProfile.experience}
                  onChange={(e) => setEditProfile({ ...editProfile, experience: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">City</label>
                <select
                  value={editProfile.city}
                  onChange={(e) => setEditProfile({ ...editProfile, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Service Area</label>
                <input
                  type="text"
                  value={editProfile.area}
                  onChange={(e) => setEditProfile({ ...editProfile, area: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Bio</label>
              <textarea
                rows={2}
                value={editProfile.bio}
                onChange={(e) => setEditProfile({ ...editProfile, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
            >
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Manage Offered Services */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 space-y-4 self-start">
          <h2 className="font-display font-bold text-lg text-[#252525]">My Listed Services</h2>
          <div className="space-y-2">
            {(activeProvider.services || []).map((s) => (
              <div
                key={s.title}
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs"
              >
                <div>
                  <p className="font-bold text-[#252525]">{s.title}</p>
                  <p className="text-[#252525]/60">{s.duration}</p>
                </div>
                <span className="font-extrabold text-[#E31E24]">₹{s.price}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddService} className="pt-3 border-t border-[#E5E5E5] space-y-2.5">
            <p className="text-xs font-bold text-[#252525]">Add New Service</p>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Service title (e.g. Motor Rewinding)"
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="50"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="₹ Price"
                className="px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
              />
              <input
                type="text"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                placeholder="Duration"
                className="px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1 py-2 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Service
            </button>
          </form>
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="glass-panel rounded-3xl p-6 space-y-3">
        <h2 className="font-display font-bold text-lg text-[#252525]">
          Customer Reviews ({providerReviews.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {providerReviews.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-2xl bg-white border border-[#E5E5E5] space-y-1.5"
            >
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#252525]">{r.customerName}</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {r.rating}
                </span>
              </div>
              <p className="text-xs text-[#252525]/70">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
