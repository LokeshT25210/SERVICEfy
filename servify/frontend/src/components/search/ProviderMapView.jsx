import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Star,
  Zap,
} from 'lucide-react';
import {
  getGoogleMapsEmbedUrl,
  getGoogleMapsLink,
  getProviderCoords,
} from '../../utils/geo';

export default function ProviderMapView({ providers, userCoords }) {
  const [selectedId, setSelectedId] = useState(providers[0]?.id ?? null);

  useEffect(() => {
    if (!providers.some((p) => p.id === selectedId)) {
      setSelectedId(providers[0]?.id ?? null);
    }
  }, [providers, selectedId]);

  if (!providers || providers.length === 0) {
    return null;
  }

  const activeProvider =
    providers.find((p) => p.id === selectedId) || providers[0];
  const activeCoords = getProviderCoords(activeProvider);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Interactive Pin List */}
      <div className="xl:col-span-5 glass-panel rounded-3xl p-4 space-y-2.5 max-h-[520px] overflow-y-auto">
        <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E5E5E5]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#252525]/65">
            Nearby Pins ({providers.length})
          </span>
          {userCoords && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <Navigation className="w-3 h-3" />
              GPS Sorted
            </span>
          )}
        </div>

        {providers.map((p) => {
          const isSelected = p.id === activeProvider.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                isSelected
                  ? 'bg-[#E31E24]/8 border-[#E31E24] shadow-sm'
                  : 'bg-white border-[#E5E5E5] hover:border-[#E31E24]/50'
              }`}
            >
              <img
                src={p.image}
                alt={p.name}
                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E5E5E5]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-bold text-sm text-[#252525] truncate">
                    {p.name}
                  </p>
                  <span className="text-xs font-extrabold text-[#E31E24] shrink-0">
                    ₹{p.hourlyRate}/hr
                  </span>
                </div>
                <p className="text-[11px] text-[#252525]/70 truncate">
                  {p.category} • {p.area}, {p.city}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px]">
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#252525]">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {p.rating}
                  </span>
                  {typeof p.distanceKm === 'number' && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                      {p.distanceKm.toFixed(1)} km
                    </span>
                  )}
                  {p.emergency && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#E31E24] text-white font-bold text-[10px]">
                      <Zap className="w-2.5 h-2.5" /> 24/7
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Google Maps Preview + Selected Provider Card */}
      <div className="xl:col-span-7 glass-panel rounded-3xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="relative rounded-2xl overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5] h-72 sm:h-80">
          <iframe
            title={`Location of ${activeProvider.name}`}
            src={getGoogleMapsEmbedUrl(activeCoords.lat, activeCoords.lng)}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href={getGoogleMapsLink(activeCoords.lat, activeCoords.lng)}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-xs font-bold text-[#252525] shadow-md border border-[#E5E5E5]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#E31E24]" />
            Open in Google Maps
          </a>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E5E5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-base text-[#252525]">
                {activeProvider.name}
              </h3>
              {activeProvider.verified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  <CheckCircle2 className="w-3 h-3" /> Verified
                </span>
              )}
            </div>
            <p className="text-xs text-[#252525]/70 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#E31E24]" />
              {activeProvider.area}, {activeProvider.city}
              {typeof activeProvider.distanceKm === 'number'
                ? ` • ${activeProvider.distanceKm.toFixed(1)} km from you`
                : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to={`/provider/${activeProvider.id}`}
              className="px-4 py-2 rounded-full bg-[#F5F5F5] hover:bg-[#E5E5E5] text-xs font-bold text-[#252525]"
            >
              View Profile
            </Link>
            <Link
              to={`/book/${activeProvider.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-bold servify-red-glow"
            >
              Book ₹{activeProvider.hourlyRate}/hr
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
