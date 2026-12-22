import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getGoogleMapsEmbedUrl, getGoogleMapsLink, getProviderCoords } from '../utils/geo';

export default function ProviderProfilePage() {
  const { id } = useParams();
  const { providers, reviews } = useApp();
  const [showPhone, setShowPhone] = useState(false);

  const provider = providers.find((p) => String(p.id) === String(id));

  if (!provider) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="font-display font-bold text-xl text-[#252525]">Professional not found</p>
        <Link
          to="/search"
          className="mt-4 inline-block px-5 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold"
        >
          Back to Search
        </Link>
      </div>
    );
  }

  const providerReviews = reviews.filter((r) => String(r.providerId) === String(provider.id));
  const coords = getProviderCoords(provider);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E31E24] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Professionals
      </Link>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4">
          <div className="relative rounded-2xl overflow-hidden border-2 border-white shadow-md">
            <img
              src={provider.image}
              alt={provider.name}
              className="w-full h-64 object-cover"
            />
            {provider.verified && (
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-emerald-700 text-xs font-bold shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified Pro
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] text-xs font-bold">
              {provider.category}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-xs font-semibold text-[#252525]">
              <MapPin className="w-3.5 h-3.5 text-[#E31E24]" />
              {provider.area}, {provider.city}
            </span>
            {provider.emergency && (
              <span className="px-3 py-1 rounded-full bg-[#E31E24] text-white text-xs font-bold">
                24/7 Emergency Ready
              </span>
            )}
          </div>

          <h1 className="font-display font-extrabold text-3xl text-[#252525]">{provider.name}</h1>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#252525]">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {provider.rating} ({provider.reviewsCount} reviews)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#252525]/75 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#E31E24]" />
              {provider.experience}+ Years Experience
            </span>
            <span className="font-display font-extrabold text-lg text-[#252525]">
              ₹{provider.hourlyRate}
              <span className="text-xs font-normal text-[#252525]/60">/hr</span>
            </span>
          </div>

          <p className="text-sm text-[#252525]/75 leading-relaxed">{provider.bio}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/book/${provider.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-bold servify-red-glow transition-all"
            >
              Book Appointment <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setShowPhone((p) => !p)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#E5E5E5] hover:border-[#E31E24] text-[#252525] text-sm font-bold transition-colors cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#E31E24]" />
              {showPhone ? provider.phone : 'Contact Provider'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#252525]">
            Services &amp; Transparent Pricing
          </h2>
          <div className="divide-y divide-[#E5E5E5]">
            {provider.services.map((srv) => (
              <div key={srv.title} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-sm text-[#252525]">{srv.title}</p>
                  <p className="text-xs text-[#252525]/60 inline-flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> Est. {srv.duration}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display font-extrabold text-sm text-[#252525]">
                    ₹{srv.price}
                  </span>
                  <Link
                    to={`/book/${provider.id}?service=${encodeURIComponent(srv.title)}`}
                    className="px-3.5 py-1.5 rounded-full bg-[#E31E24]/10 text-[#E31E24] hover:bg-[#E31E24] hover:text-white text-xs font-bold transition-colors"
                  >
                    Select
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#252525]">
            Customer Reviews ({providerReviews.length})
          </h2>
          {providerReviews.length === 0 ? (
            <p className="text-xs text-[#252525]/60">
              No reviews displayed yet for this provider. Book a service to leave the first review!
            </p>
          ) : (
            <div className="divide-y divide-[#E5E5E5]">
              {providerReviews.map((rev) => (
                <div key={rev.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#252525]">{rev.customerName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-xs text-[#252525]/75">{rev.comment}</p>
                  <p className="text-[11px] text-[#252525]/45">{rev.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-[#252525]">
              Service Location &amp; Coverage Map
            </h2>
            <p className="text-xs text-[#252525]/65">
              Centered around {provider.area}, {provider.city}
            </p>
          </div>
          <a
            href={getGoogleMapsLink(coords.lat, coords.lng)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E5E5E5] hover:border-[#E31E24] text-xs font-bold text-[#252525]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#E31E24]" />
            Open in Google Maps
          </a>
        </div>
        <div className="rounded-2xl overflow-hidden border border-[#E5E5E5] h-64 bg-[#F5F5F5]">
          <iframe
            title={`Map for ${provider.name}`}
            src={getGoogleMapsEmbedUrl(coords.lat, coords.lng)}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
