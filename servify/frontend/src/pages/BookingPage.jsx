import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin, ShieldCheck, Zap } from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function BookingPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { providers, selectedCity, createBooking } = useApp();

  const provider = providers.find((p) => String(p.id) === String(id)) || providers[0];
  const initialService =
    searchParams.get('service') || provider.services[0]?.title || provider.category;

  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedService, setSelectedService] = useState(initialService);
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState('10:00 AM');
  const [city, setCity] = useState(provider.city || selectedCity);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isEmergency, setIsEmergency] = useState(searchParams.get('emergency') === 'true');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const matchedService = provider.services.find((s) => s.title === selectedService);
  const estimatedPrice = matchedService ? matchedService.price : provider.hourlyRate;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setFormError('');
    if (date < todayStr) {
      setFormError('Please choose today or a future date.');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('Please enter a complete street address and landmark (min 8 chars).');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createBooking({
        providerId: provider.id,
        providerName: provider.name,
        category: provider.category,
        serviceTitle: selectedService,
        date,
        time,
        city,
        address: address.trim(),
        notes: notes.trim(),
        price: estimatedPrice,
        emergency: isEmergency,
      });
      setConfirmedBooking(created);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Booking could not be confirmed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="glass-panel rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#252525]">
            Booking Confirmed!
          </h1>
          <p className="text-sm text-[#252525]/70">
            Booking Reference <strong className="text-[#E31E24]">{confirmedBooking.id}</strong>{' '}
            has been sent to <strong>{confirmedBooking.providerName}</strong>.
          </p>

          <div className="rounded-2xl bg-[#F5F5F5] border border-[#E5E5E5] p-4 text-left text-xs space-y-1.5">
            <p><strong>Service:</strong> {confirmedBooking.serviceTitle}</p>
            <p><strong>Schedule:</strong> {confirmedBooking.date} at {confirmedBooking.time}</p>
            <p><strong>Address:</strong> {confirmedBooking.address}, {confirmedBooking.city}</p>
            <p><strong>Estimated Charge:</strong> ₹{confirmedBooking.price}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/customer-dashboard"
              className="px-6 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold servify-red-glow"
            >
              Track in Customer Dashboard
            </Link>
            <Link
              to="/search"
              className="px-5 py-2.5 rounded-full bg-white border border-[#E5E5E5] text-xs font-bold text-[#252525]"
            >
              Browse More Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#252525] mb-6">
        Complete Your Booking
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleConfirm} className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-4" noValidate>
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#E31E24]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#252525] mb-1.5">
              Select Service
            </label>
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm font-semibold focus:border-[#E31E24] focus:outline-none"
            >
              {provider.services.map((s) => (
                <option key={s.title} value={s.title}>
                  {s.title} — ₹{s.price}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#252525] mb-1.5">
                Preferred Date
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                <Calendar className="w-4 h-4 text-[#E31E24]" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#252525] mb-1.5">
                Time Slot
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                <Clock className="w-4 h-4 text-[#E31E24]" />
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full text-sm bg-transparent focus:outline-none"
                >
                  {['09:00 AM', '10:00 AM', '12:00 PM', '03:00 PM', '05:30 PM'].map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#252525] mb-1.5">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#252525] mb-1.5">
                Full Street Address &amp; Landmark
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                <MapPin className="w-4 h-4 text-[#E31E24] shrink-0" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat 302, Sai Residency, Benz Circle"
                  className="w-full text-sm bg-transparent focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#252525] mb-1.5">
              Describe Your Issue (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Kitchen sink pipe dripping near wall valve..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm focus:border-[#E31E24] focus:outline-none"
            />
          </div>

          {provider.emergency && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#E31E24]/8 border border-[#E31E24]/25 text-xs font-bold text-[#252525] cursor-pointer">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={(e) => setIsEmergency(e.target.checked)}
                className="accent-[#E31E24]"
              />
              <Zap className="w-4 h-4 text-[#E31E24] shrink-0" />
              <span>Mark as 24/7 Urgent / Emergency Dispatch</span>
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white text-sm font-bold servify-red-glow transition-all cursor-pointer"
          >
            {submitting ? 'Confirming Booking...' : `Confirm Booking — ₹${estimatedPrice}`}
          </button>
        </form>

        <aside className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 self-start">
          <div className="flex items-center gap-4">
            <img
              src={provider.image}
              alt={provider.name}
              className="w-16 h-16 rounded-2xl object-cover border border-[#E5E5E5]"
            />
            <div>
              <h2 className="font-display font-bold text-base text-[#252525]">{provider.name}</h2>
              <p className="text-xs text-[#252525]/65">
                {provider.category} • {provider.experience}+ Years Exp.
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified SERVIFY Pro
              </span>
            </div>
          </div>

          <div className="border-t border-[#E5E5E5] pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#252525]/70">Selected Service</span>
              <span className="font-semibold text-[#252525]">{selectedService}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#252525]/70">Visiting &amp; Inspection</span>
              <span className="font-semibold text-emerald-600">Included</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E5E5E5] text-base font-extrabold">
              <span>Estimated Total</span>
              <span className="text-[#E31E24]">₹{estimatedPrice}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
