import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GitCompare,
  LayoutGrid,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import ProviderCard from '../components/common/ProviderCard';
import ProviderMapView from '../components/search/ProviderMapView';
import { CITY_COORDS, calculateDistanceKm, getProviderCoords } from '../utils/geo';

export default function SearchResultsPage() {
  const { providers, categories, selectedCity, setSelectedCity } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState(searchParams.get('city') || selectedCity || '');
  const [maxRate, setMaxRate] = useState(600);
  const [minRating, setMinRating] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyEmergency, setOnlyEmergency] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [viewMode, setViewMode] = useState('list');
  const [userCoords, setUserCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [maxDistance, setMaxDistance] = useState(0);

  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get('q');
    const catParam = searchParams.get('category');
    const cityParam = searchParams.get('city');
    if (qParam !== null) setQuery(qParam);
    if (catParam !== null) setCategory(catParam);
    if (cityParam !== null) setCity(cityParam);
  }, [searchParams]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      const cityCenter = CITY_COORDS[city || selectedCity] || CITY_COORDS.Vijayawada;
      setUserCoords(cityCenter);
      setSortBy('distance_asc');
      setGpsStatus(`Using ${city || selectedCity} center`);
      return;
    }
    setGpsStatus('Detecting...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortBy('distance_asc');
        setGpsStatus('GPS Active');
      },
      () => {
        const cityCenter = CITY_COORDS[city || selectedCity] || CITY_COORDS.Vijayawada;
        setUserCoords(cityCenter);
        setSortBy('distance_asc');
        setGpsStatus(`City Center (${city || selectedCity})`);
      },
      { timeout: 6000 }
    );
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const withDist = providers.map((p) => {
      if (!userCoords) return p;
      const coords = getProviderCoords(p);
      const distanceKm = calculateDistanceKm(
        userCoords.lat,
        userCoords.lng,
        coords.lat,
        coords.lng
      );
      return { ...p, distanceKm };
    });

    const list = withDist.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.category} ${p.area} ${p.bio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category && p.category !== category) return false;
      if (city && p.city !== city) return false;
      if (p.hourlyRate > maxRate) return false;
      if (p.rating < minRating) return false;
      if (onlyAvailable && !p.available) return false;
      if (onlyEmergency && !p.emergency) return false;
      if (maxDistance > 0 && typeof p.distanceKm === 'number' && p.distanceKm > maxDistance) {
        return false;
      }
      return true;
    });

    if (sortBy === 'distance_asc' && userCoords) {
      return [...list].sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.hourlyRate - b.hourlyRate);
    if (sortBy === 'exp_desc') return [...list].sort((a, b) => b.experience - a.experience);
    return [...list].sort((a, b) => b.rating - a.rating);
  }, [providers, query, category, city, maxRate, minRating, onlyAvailable, onlyEmergency, sortBy, userCoords, maxDistance]);

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 3
        ? [...prev, id]
        : prev
    );
  };

  const comparedProviders = providers.filter((p) => compareIds.includes(p.id));

  const clearAll = () => {
    setQuery('');
    setCategory('');
    setCity('');
    setMaxRate(600);
    setMinRating(0);
    setOnlyAvailable(false);
    setOnlyEmergency(false);
    setMaxDistance(0);
    setUserCoords(null);
    setGpsStatus('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex items-center gap-2.5 flex-1 px-3 py-2 rounded-xl bg-white border border-[#E5E5E5]">
          <Search className="w-4 h-4 text-[#252525]/50 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plumber, electrician, area..."
            className="w-full text-sm bg-transparent focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#E5E5E5]">
          <MapPin className="w-4 h-4 text-[#E31E24]" />
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (e.target.value) setSelectedCity(e.target.value);
            }}
            className="text-sm font-semibold bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="">All Cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5E5] text-sm font-semibold text-[#252525] focus:outline-none cursor-pointer"
        >
          <option value="rating">Sort: Top Rated</option>
          {userCoords && <option value="distance_asc">Sort: Nearest First</option>}
          <option value="price_asc">Sort: Lowest Price</option>
          <option value="exp_desc">Sort: Most Experienced</option>
        </select>

        <button
          type="button"
          onClick={handleDetectLocation}
          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
            userCoords
              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
              : 'bg-white border-[#E5E5E5] text-[#252525] hover:border-[#E31E24]'
          }`}
        >
          <LocateFixed className="w-4 h-4 text-[#E31E24]" />
          <span>{gpsStatus || 'Near Me (GPS)'}</span>
        </button>

        <div className="inline-flex rounded-xl bg-white border border-[#E5E5E5] p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              viewMode === 'list' ? 'bg-[#E31E24] text-white' : 'text-[#252525]/70'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              viewMode === 'map' ? 'bg-[#E31E24] text-white' : 'text-[#252525]/70'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Map
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 glass-panel rounded-2xl p-5 space-y-5 self-start">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
            <span className="flex items-center gap-2 font-display font-bold text-sm text-[#252525]">
              <SlidersHorizontal className="w-4 h-4 text-[#E31E24]" />
              Filters
            </span>
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-bold text-[#E31E24] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#252525]/60 mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-[#252525]/70">Max Hourly Charge</span>
              <span className="text-[#E31E24]">₹{maxRate}/hr</span>
            </div>
            <input
              type="range"
              min="150"
              max="600"
              step="50"
              value={maxRate}
              onChange={(e) => setMaxRate(Number(e.target.value))}
              className="w-full accent-[#E31E24] cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#252525]/60 mb-2">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold"
            >
              <option value={0}>Any Rating</option>
              <option value={4.5}>4.5★ &amp; Above</option>
              <option value={4.8}>4.8★ &amp; Above</option>
            </select>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#252525] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#E31E24]"
              />
              Available Today Only
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#252525] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyEmergency}
                onChange={(e) => setOnlyEmergency(e.target.checked)}
                className="accent-[#E31E24]"
              />
              <Zap className="w-3.5 h-3.5 text-[#E31E24]" />
              24/7 Emergency Support
            </label>
          </div>

          {userCoords && (
            <div className="pt-2 border-t border-[#E5E5E5]">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#252525]/60 mb-2">
                Radius Filter
              </label>
              <select
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold"
              >
                <option value={0}>Any Distance</option>
                <option value={5}>Within 5 km</option>
                <option value={15}>Within 15 km</option>
                <option value={50}>Within 50 km</option>
              </select>
            </div>
          )}
        </aside>

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="text-sm font-bold text-[#252525]">
              Showing {results.length} Professional{results.length === 1 ? '' : 's'}
              {city ? ` in ${city}` : ''}
            </p>

            {compareIds.length >= 2 && (
              <button
                type="button"
                onClick={() => setShowCompare(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#252525] text-white text-xs font-bold hover:bg-[#E31E24] transition-colors cursor-pointer"
              >
                <GitCompare className="w-3.5 h-3.5" />
                Compare ({compareIds.length})
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <p className="font-display font-bold text-base text-[#252525]">
                No professionals matched your filters
              </p>
              <p className="text-xs text-[#252525]/65 mt-1">
                Try increasing max hourly charge or selecting &ldquo;All Cities&rdquo;.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 px-5 py-2 rounded-full bg-[#E31E24] text-white text-xs font-bold cursor-pointer"
              >
                Show All Professionals
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <ProviderMapView providers={results} userCoords={userCoords} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {results.map((pro) => {
                const isCompared = compareIds.includes(pro.id);
                return (
                  <div key={pro.id} className="space-y-2">
                    <ProviderCard provider={pro} />
                    <button
                      type="button"
                      onClick={() => toggleCompare(pro.id)}
                      className={`w-full py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                        isCompared
                          ? 'bg-[#252525] text-white border-[#252525]'
                          : 'bg-white text-[#252525]/70 border-[#E5E5E5] hover:border-[#E31E24]'
                      }`}
                    >
                      {isCompared ? '✓ Added to Compare' : '+ Compare Rate & Rating'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showCompare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="glass-panel w-full max-w-3xl rounded-3xl bg-white p-6 overflow-x-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
              <h3 className="font-display font-bold text-lg text-[#252525]">
                Compare Service Professionals
              </h3>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="p-1 text-[#252525]/60 hover:text-[#252525] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <table className="w-full mt-4 text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E5]">
                  <th className="py-2 text-[#252525]/60">Metric</th>
                  {comparedProviders.map((p) => (
                    <th key={p.id} className="py-2 font-bold text-sm text-[#252525]">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Category</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3">{p.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Hourly Charge</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3 font-extrabold text-[#E31E24]">
                      ₹{p.hourlyRate}/hr
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Rating</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3 font-bold">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {p.rating} ({p.reviewsCount})
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Experience</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3">{p.experience}+ Years</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Location</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3">{p.area}, {p.city}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-[#252525]/70">Action</td>
                  {comparedProviders.map((p) => (
                    <td key={p.id} className="py-3">
                      <Link
                        to={`/book/${p.id}`}
                        className="inline-block px-3.5 py-1.5 rounded-full bg-[#E31E24] text-white font-bold"
                      >
                        Book Now
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
