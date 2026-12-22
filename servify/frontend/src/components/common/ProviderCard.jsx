import { Link } from 'react-router-dom';
import { Star, CheckCircle2, ArrowRight, MapPin } from 'lucide-react';

export default function ProviderCard({ provider }) {
  const formattedReviews =
    provider.reviewsCount >= 1000
      ? `${(provider.reviewsCount / 1000).toFixed(1)}k`
      : provider.reviewsCount;

  return (
    <div className="group bg-white/95 rounded-2xl border border-[#E5E5E5] hover:border-[#E31E24]/40 overflow-hidden servify-shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative h-44 bg-[#F5F5F5] overflow-hidden">
        <img
          src={provider.image}
          alt={provider.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent" />
        {provider.verified && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-emerald-700 text-xs font-semibold shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Verified
          </span>
        )}
        {provider.emergency && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E31E24] text-white text-[11px] font-semibold shadow-sm">
            24/7 Emergency
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <Link
            to={`/provider/${provider.id}`}
            className="font-display font-bold text-base text-[#252525] hover:text-[#E31E24] transition-colors line-clamp-1"
          >
            {provider.name}
          </Link>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            {provider.category} • {provider.experience}+ Years Exp.
          </p>

          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-bold text-[#252525]">{provider.rating}</span>
            <span className="text-[#252525]/60">({formattedReviews} reviews)</span>
          </div>

          <div className="flex items-center justify-between gap-2 mt-1.5 text-xs text-[#252525]/65">
            <span className="flex items-center gap-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
              <span className="truncate">{provider.city} • {provider.area}</span>
            </span>
            {typeof provider.distanceKm === 'number' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                {provider.distanceKm.toFixed(1)} km
              </span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
          <div>
            <span className="font-display font-extrabold text-lg text-[#252525]">
              ₹{provider.hourlyRate}
            </span>
            <span className="text-xs text-[#252525]/60">/hr</span>
          </div>

          <Link
            to={`/book/${provider.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-xs font-semibold servify-red-glow transition-all"
          >
            <span>Book Now</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
