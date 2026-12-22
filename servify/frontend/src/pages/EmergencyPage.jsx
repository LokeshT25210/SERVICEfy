import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldAlert,
  Star,
  Zap,
} from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function EmergencyPage() {
  const { providers, selectedCity, setSelectedCity } = useApp();
  const [cityFilter, setCityFilter] = useState(selectedCity || '');

  const emergencyPros = useMemo(() => {
    return providers
      .filter((p) => p.emergency && (!cityFilter || p.city === cityFilter))
      .sort((a, b) => Number(b.available) - Number(a.available) || b.rating - a.rating);
  }, [providers, cityFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-[#252525] via-[#2F2525] to-[#B7161B] text-white p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E31E24] text-white text-xs font-bold">
            <Zap className="w-3.5 h-3.5" />
            24/7 Emergency Rapid Dispatch
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">
            Need Urgent Repair Help Right Now?
          </h1>
          <p className="text-sm text-white/80">
            Connect directly with verified 24/7 plumbers, electricians, AC technicians, and roadside mechanics ready for immediate dispatch.
          </p>
        </div>

        <div className="glass-dark rounded-2xl p-4 space-y-2 text-xs min-w-[240px]">
          <label className="block font-bold uppercase tracking-wider text-white/70">
            Filter Emergency City
          </label>
          <div className="flex items-center gap-2 bg-white text-[#252525] px-3 py-2.5 rounded-xl">
            <MapPin className="w-4 h-4 text-[#E31E24]" />
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                if (e.target.value) setSelectedCity(e.target.value);
              }}
              className="w-full font-semibold bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Burst Pipe or Heavy Leak',
            tip: 'Turn off the main water shut-off valve before booking urgent plumbing help.',
          },
          {
            title: 'Short Circuit or Burning Smell',
            tip: 'Switch off the main MCB breaker immediately and keep away from wet outlets.',
          },
          {
            title: 'Vehicle Breakdown',
            tip: 'Turn on hazard lights and share your nearest highway or colony landmark.',
          },
        ].map((item) => (
          <div key={item.title} className="glass-panel rounded-2xl p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E31E24]/10 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4 text-[#E31E24]" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-[#252525]">{item.title}</p>
              <p className="text-xs text-[#252525]/70 mt-0.5">{item.tip}</p>
            </div>
          </div>
        ))}
      </div>

      {emergencyPros.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#E31E24] mx-auto" />
          <p className="font-display font-bold text-base text-[#252525]">
            No 24/7 emergency pros listed in {cityFilter || 'this city'} yet
          </p>
          <button
            type="button"
            onClick={() => setCityFilter('')}
            className="px-5 py-2 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
          >
            Show All Cities
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {emergencyPros.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden servify-shadow flex flex-col"
            >
              <div className="relative h-40 bg-[#F5F5F5]">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-bold shadow">
                  <Zap className="w-3 h-3" /> 24/7 Ready
                </span>
                {p.verified && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-emerald-700 text-[11px] font-bold shadow">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-base text-[#252525] truncate">
                      {p.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {p.rating}
                    </span>
                  </div>
                  <p className="text-xs text-[#252525]/70 mt-0.5">
                    {p.category} • {p.area}, {p.city}
                  </p>
                  <p className="text-xs text-[#252525]/65 mt-1.5 inline-flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#E31E24]" />
                    {p.phone}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                  <span className="font-display font-extrabold text-base text-[#252525]">
                    ₹{p.hourlyRate}
                    <span className="text-xs font-normal text-[#252525]/60">/hr</span>
                  </span>
                  <Link
                    to={`/book/${p.id}?emergency=true`}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      p.available
                        ? 'bg-[#E31E24] hover:bg-[#C4161C] text-white servify-red-glow'
                        : 'bg-slate-200 text-[#252525]/60 pointer-events-none'
                    }`}
                  >
                    <span>{p.available ? 'Urgent Dispatch' : 'Unavailable'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
