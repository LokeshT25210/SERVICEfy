import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  Briefcase,
  Info,
  Mail,
  MapPin,
  Bell,
  ChevronDown,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  User,
  Zap,
} from 'lucide-react';
import { CITIES } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

export default function Navbar() {
  const {
    selectedCity,
    setSelectedCity,
    user,
    logoutUser,
    notifications,
    markAllNotificationsRead,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const dashboardPath =
    user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN'
      ? '/admin-dashboard'
      : user?.role === 'ROLE_PROVIDER' || user?.role === 'PROVIDER'
      ? '/provider-dashboard'
      : '/customer-dashboard';

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#E31E24] text-white servify-red-glow'
        : 'text-[#252525] hover:bg-white/80 hover:text-[#E31E24]'
    }`;

  return (
    <header className="sticky top-0 z-50 px-4 sm:px-6 lg:px-10 pt-3 pb-2 bg-[#F5F5F5]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E5E5] shadow-sm flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
              <path
                d="M5 17L18 6L31 17V30C31 30.55 30.55 31 30 31H6C5.45 31 5 30.55 5 30V17Z"
                stroke="#E31E24"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M21.5 14.5C20.2 13.2 18.1 13.2 16.8 14.5L13.5 17.8L18.2 22.5L21.5 19.2C22.8 17.9 22.8 15.8 21.5 14.5Z"
                fill="#252525"
              />
              <path
                d="M14.5 21.5L11.5 24.5"
                stroke="#E31E24"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="font-display font-extrabold text-xl tracking-tight leading-none">
              <span className="text-[#252525]">SERVI</span>
              <span className="text-[#E31E24]">FY</span>
            </div>
            <p className="text-[11px] font-medium text-[#252525]/70 mt-0.5">
              Your City, Every Service.
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 p-1.5 rounded-full glass-panel">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="w-4 h-4" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/services" className={navLinkClass}>
            <LayoutGrid className="w-4 h-4" />
            <span>Services</span>
          </NavLink>
          <NavLink to="/register?role=provider" className={navLinkClass}>
            <Briefcase className="w-4 h-4" />
            <span>For Professionals</span>
          </NavLink>
          <a
            href="#why-servify"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
              setTimeout(() => {
                document.getElementById('why-servify')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-[#252525] hover:bg-white/80 hover:text-[#E31E24] transition-all"
          >
            <Info className="w-4 h-4" />
            <span>About</span>
          </a>
          <NavLink to="/search" className={navLinkClass}>
            <Mail className="w-4 h-4" />
            <span>Find Pros</span>
          </NavLink>
          <NavLink to="/emergency" className={navLinkClass}>
            <Zap className="w-4 h-4" />
            <span>Emergency</span>
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full glass-panel text-sm font-medium">
            <MapPin className="w-4 h-4 text-[#E31E24] shrink-0" />
            <select
              aria-label="Select city"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent text-[#252525] font-medium focus:outline-none cursor-pointer pr-1"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="relative w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#252525] hover:text-[#E31E24] transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#E31E24]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E5E5E5] shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                  <span className="text-xs font-bold text-[#252525]">
                    Notifications ({unreadCount})
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-semibold text-[#E31E24] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-[#E5E5E5]">
                  {notifications.slice(0, 5).map((n) => (
                    <div key={n.id} className={`py-2.5 ${n.read ? 'opacity-65' : ''}`}>
                      <p className="text-xs font-bold text-[#252525]">{n.title}</p>
                      <p className="text-[11px] text-[#252525]/70">{n.message}</p>
                      <p className="text-[10px] text-[#252525]/45 mt-0.5">{n.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full glass-panel hover:bg-white transition-all cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#E31E24] text-white text-xs font-bold flex items-center justify-center uppercase">
                  {user.name.slice(0, 2)}
                </div>
                <span className="hidden md:inline text-sm font-semibold max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#252525]/70" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[#E5E5E5] shadow-xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-[#E5E5E5] mb-1">
                    <p className="text-xs font-semibold text-[#252525] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#252525]/60 uppercase tracking-wider">{user.role}</p>
                  </div>
                  <Link
                    to={dashboardPath}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-[#F5F5F5] text-[#252525]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#E31E24]" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setProfileOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-red-50 text-[#E31E24] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#252525] text-white text-sm font-semibold hover:bg-[#E31E24] transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#252525]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden mt-3 p-4 rounded-2xl bg-white border border-[#E5E5E5] shadow-lg space-y-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F5F5F5] mb-2">
            <MapPin className="w-4 h-4 text-[#E31E24]" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent text-sm font-medium w-full focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-[#F5F5F5]">Home</Link>
          <Link to="/services" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-[#F5F5F5]">Services</Link>
          <Link to="/search" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-[#F5F5F5]">Find Professionals</Link>
          <Link to="/emergency" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-[#E31E24] hover:bg-red-50">24/7 Emergency</Link>
          <Link to="/register?role=provider" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-[#F5F5F5]">For Professionals</Link>
          {!user && (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold bg-[#E31E24] text-white text-center">
              Login / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
