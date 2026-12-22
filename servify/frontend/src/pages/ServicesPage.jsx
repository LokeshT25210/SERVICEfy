import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import CategoryIcon from '../components/common/CategoryIcon';

export default function ServicesPage() {
  const { categories, selectedCity } = useApp();
  const [query, setQuery] = useState('');

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      (c.description || '').toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#E31E24]/10 text-[#E31E24] text-xs font-bold">
            Explore All Categories
          </span>
          <h1 className="font-display font-extrabold text-3xl text-[#252525] mt-2">
            Every Home &amp; City Service in {selectedCity}
          </h1>
          <p className="text-sm text-[#252525]/70 mt-1">
            Select a category to browse background-verified professionals with transparent rates.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E5E5E5] w-full md:w-80">
          <Search className="w-4 h-4 text-[#252525]/45 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter service categories..."
            className="w-full text-sm bg-transparent focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((cat) => (
          <Link
            key={cat.id}
            to={`/search?category=${encodeURIComponent(cat.name)}&city=${encodeURIComponent(
              selectedCity
            )}`}
            className="group glass-panel rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#E31E24]/10 flex items-center justify-center group-hover:bg-[#E31E24] transition-colors">
                  <CategoryIcon
                    name={cat.icon}
                    className="w-6 h-6 text-[#E31E24] group-hover:text-white transition-colors"
                  />
                </div>
                <span className="px-3 py-1 rounded-full bg-white border border-[#E5E5E5] text-xs font-bold text-[#252525]">
                  {cat.providersCount || 50}+ Pros
                </span>
              </div>

              <h2 className="font-display font-bold text-lg text-[#252525] mt-4 group-hover:text-[#E31E24] transition-colors">
                {cat.name}
              </h2>
              <p className="text-xs text-[#252525]/70 mt-1.5 leading-relaxed">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs font-bold text-[#E31E24]">
              <span>Browse {cat.name}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
