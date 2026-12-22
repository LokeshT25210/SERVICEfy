import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#252525] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="font-display font-extrabold text-2xl tracking-tight">
            SERVI<span className="text-[#E31E24]">FY</span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">
            Your City, Every Service. Helping newcomers and residents find trusted, verified local
            professionals in minutes.
          </p>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400 bg-white/5 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            100% Background-Verified Pros
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm uppercase tracking-wider text-white/90 mb-3">
            Explore
          </h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/services" className="hover:text-white transition-colors">All Services</Link></li>
            <li><Link to="/search" className="hover:text-white transition-colors">Find Professionals</Link></li>
            <li><Link to="/register?role=provider" className="hover:text-white transition-colors">Join as a Pro</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-sm uppercase tracking-wider text-white/90 mb-3">
            Dashboards
          </h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/customer-dashboard" className="hover:text-white transition-colors">Customer Portal</Link></li>
            <li><Link to="/provider-dashboard" className="hover:text-white transition-colors">Provider Portal</Link></li>
            <li><Link to="/admin-dashboard" className="hover:text-white transition-colors">Admin Console</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-sm uppercase tracking-wider text-white/90 mb-3">
            Support
          </h4>
          <ul className="space-y-2.5 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#E31E24]" />
              Vijayawada • Hyderabad • Bengaluru
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#E31E24]" />
              +91 1800-SERVIFY (24/7)
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#E31E24]" />
              support@servify.in
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>© {new Date().getFullYear()} SERVIFY Technologies. All rights reserved.</p>
          <p className="font-display italic text-sm text-white/90">
            Your Problem... <span className="text-[#E31E24] font-semibold">Our Service!</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
