import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Zap,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  Users,
  Star,
  Handshake,
} from 'lucide-react';
import { CITIES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import CategoryIcon from '../components/common/CategoryIcon';
import ProviderCard from '../components/common/ProviderCard';

export default function LandingPage() {
  const { selectedCity, setSelectedCity, providers, categories } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    params.set('city', selectedCity);
    navigate(`/search?${params.toString()}`);
  };

  const featuredProviders = providers.filter((p) => p.city === selectedCity).slice(0, 4);
  const displayProviders = featuredProviders.length >= 4 ? featuredProviders : providers.slice(0, 4);

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 w-[440px] h-[440px] rounded-full bg-[#E31E24]/12 blur-3xl" />
      <div className="pointer-events-none absolute top-96 -left-32 w-80 h-80 rounded-full bg-[#E31E24]/8 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-10 space-y-10">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6 fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-[#E5E5E5] shadow-sm text-xs font-semibold text-[#252525]">
              <Zap className="w-3.5 h-3.5 text-[#E31E24] fill-[#E31E24]" />
              <span>Trusted by 1L+ Happy Customers</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.1] tracking-tight text-[#252525]">
              Find Trusted <br className="hidden sm:block" />
              <span className="text-[#E31E24]">Service Providers</span> <br className="hidden sm:block" />
              Near You
            </h1>

            <p className="text-base sm:text-lg text-[#252525]/75 max-w-xl">
              From plumbing to painting – get everything you need, all in one place!
              <span className="block w-28 h-1 bg-[#E31E24]/70 rounded-full mt-2" />
            </p>

            <form
              onSubmit={handleSearch}
              className="glass-panel rounded-2xl sm:rounded-full p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
                <Search className="w-5 h-5 text-[#252525]/50 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for any service... (e.g. Plumber, Electrician)"
                  className="w-full bg-transparent text-sm text-[#252525] placeholder:text-[#252525]/45 focus:outline-none"
                />
              </div>

              <div className="hidden sm:block w-px h-7 bg-[#E5E5E5]" />

              <div className="flex items-center gap-1.5 px-3 py-2 sm:py-0">
                <MapPin className="w-4 h-4 text-[#E31E24] shrink-0" />
                <select
                  aria-label="Hero city selector"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-[#252525] focus:outline-none cursor-pointer"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl sm:rounded-full bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold servify-red-glow transition-all cursor-pointer"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#252525]/55">Popular:</span>
              {['Plumbing', 'Electrical', 'AC Repair', 'Cleaning', 'Carpentry'].map((tag) => (
                <Link
                  key={tag}
                  to={`/search?category=${encodeURIComponent(tag)}&city=${encodeURIComponent(selectedCity)}`}
                  className="px-3 py-1 rounded-full bg-white/90 border border-[#E5E5E5] hover:border-[#E31E24] hover:text-[#E31E24] font-semibold text-[#252525]/80 transition-colors"
                >
                  {tag}
                </Link>
              ))}
              <Link
                to="/emergency"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] hover:bg-[#E31E24] hover:text-white font-bold transition-colors"
              >
                <Zap className="w-3 h-3" /> 24/7 Emergency
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative fade-up">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
              <img
                src="https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=900&q=85"
                alt="SERVIFY Verified Technician"
                className="w-full h-[360px] sm:h-[410px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

              <div className="absolute top-6 left-4 glass-dark text-white px-3.5 py-2 rounded-xl flex items-center gap-2.5 shadow-lg float-slow">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs font-semibold leading-tight">
                  Verified <br /> Professionals
                </div>
              </div>

              <div className="absolute top-1/3 right-4 glass-dark text-white px-3.5 py-2 rounded-xl flex items-center gap-2.5 shadow-lg float-slow-delayed">
                <div className="w-7 h-7 rounded-lg bg-[#E31E24] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs font-semibold leading-tight">
                  Quick Service <br /> On Demand
                </div>
              </div>

              <div className="absolute bottom-5 right-4 glass-dark text-white px-3.5 py-2 rounded-xl flex items-center gap-2.5 shadow-lg float-slow">
                <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                  <Headphones className="w-4 h-4 text-white" />
                </div>
                <div className="text-xs font-semibold leading-tight">
                  24/7 <br /> Support
                </div>
              </div>

              <div className="absolute bottom-5 left-5 text-white">
                <span className="inline-block px-3 py-1 rounded-full bg-[#E31E24] text-[11px] font-bold tracking-wide uppercase">
                  SERVIFY Certified
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* EXPLORE SERVICES */}
        <section className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#252525] flex items-center gap-2">
              <span className="w-1.5 h-6 rounded-full bg-[#E31E24]" />
              Explore Services
            </h2>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#E31E24] hover:underline"
            >
              View All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                to={`/search?category=${encodeURIComponent(cat.name)}&city=${encodeURIComponent(
                  selectedCity
                )}`}
                className="group flex flex-col items-center justify-center gap-2.5 p-3.5 rounded-2xl bg-white border border-[#E5E5E5] hover:border-[#E31E24]/40 hover:shadow-md hover:-translate-y-0.5 transition-all text-center"
              >
                <div className="w-11 h-11 rounded-xl bg-[#E31E24]/8 group-hover:bg-[#E31E24] flex items-center justify-center transition-colors">
                  <CategoryIcon
                    name={cat.icon}
                    className="w-5 h-5 text-[#E31E24] group-hover:text-white transition-colors"
                  />
                </div>
                <span className="text-xs font-semibold text-[#252525] leading-tight">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FEATURED PROFESSIONALS + WHY CHOOSE SERVIFY */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#252525] flex items-center gap-2">
                <span className="w-1.5 h-6 rounded-full bg-[#E31E24]" />
                Featured Professionals
              </h2>
              <Link
                to="/search"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#E31E24] hover:underline"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {displayProviders.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>
          </div>

          <div
            id="why-servify"
            className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#E31E24] via-[#D0171D] to-[#9E0F14] text-white p-7 flex flex-col justify-between shadow-xl relative overflow-hidden"
          >
            <div className="pointer-events-none absolute -bottom-10 -right-10 w-48 h-48 rounded-full bg-white/10 blur-xl" />
            <div className="space-y-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-display font-bold text-xl">Why Choose SERVIFY?</h3>
              </div>

              <ul className="space-y-3.5 text-sm">
                {[
                  'Verified & Experienced Professionals',
                  'Transparent Pricing',
                  'Instant Booking',
                  '24/7 Customer Support',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-white/95 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 relative z-10">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#E31E24] text-sm font-bold hover:bg-[#F5F5F5] transition-colors shadow-md"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* STATS & TAGLINE BAR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-9 glass-panel rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E31E24]/10 flex items-center justify-center text-[#E31E24]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-extrabold text-lg text-[#252525]">1L+</div>
                <div className="text-xs text-[#252525]/70">Happy Customers</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E31E24]/10 flex items-center justify-center text-[#E31E24]">
                <Star className="w-5 h-5 fill-[#E31E24]" />
              </div>
              <div>
                <div className="font-display font-extrabold text-lg text-[#252525]">4.8/5</div>
                <div className="text-xs text-[#252525]/70">Customer Rating</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E31E24]/10 flex items-center justify-center text-[#E31E24]">
                <Handshake className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-extrabold text-lg text-[#252525]">50K+</div>
                <div className="text-xs text-[#252525]/70">Service Providers</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E31E24]/10 flex items-center justify-center text-[#E31E24]">
                <Zap className="w-5 h-5 fill-[#E31E24]" />
              </div>
              <div>
                <div className="font-display font-extrabold text-lg text-[#252525]">Instant</div>
                <div className="text-xs text-[#252525]/70">24/7 Support</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 rounded-2xl bg-gradient-to-r from-[#E31E24] via-[#CF181E] to-[#A60F14] text-white px-6 py-4 text-center shadow-lg servify-red-glow">
            <p className="font-hand font-bold text-2xl leading-tight tracking-wide">
              Your Problem... <br className="hidden lg:block" /> Our Service!
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
