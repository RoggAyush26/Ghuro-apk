import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { GhuroLogo } from './GhuroLogo';
import { useFirebase } from '../context/FirebaseContext';

export function SiteNavbar() {
  const { user, isAdmin, profile } = useFirebase();
  const [scrolled, setScrolled] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDestOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!destOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDestOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDestOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [destOpen]);

  const overHero = isHome && !scrolled && !mobileOpen;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
      overHero
        ? isActive
          ? 'text-white'
          : 'text-white/90 hover:text-white'
        : isActive
          ? 'text-brand-purple'
          : 'text-ink-primary/85 hover:text-brand-purple'
    }`;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
        overHero
          ? 'bg-gradient-to-b from-[#171329]/55 via-[#171329]/25 to-transparent border-b border-transparent'
          : 'bg-white/94 backdrop-blur-md border-b border-line-subtle shadow-[0_4px_20px_rgba(37,33,58,0.05)]'
      }`}
    >
      <div className="mx-auto max-w-[1280px] h-[80px] px-5 sm:px-8 flex items-center justify-between gap-6">
        <Link to="/" aria-label="Ghuro Home" className="shrink-0 flex items-center">
          <GhuroLogo size="nav" variant={overHero ? 'light' : 'dark'} />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={destOpen}
              aria-haspopup="menu"
              onClick={() => setDestOpen((v) => !v)}
              className={`inline-flex items-center gap-1 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                overHero
                  ? 'text-white/90 hover:text-white'
                  : location.pathname.startsWith('/destinations')
                    ? 'text-brand-purple'
                    : 'text-ink-primary/85 hover:text-brand-purple'
              }`}
            >
              <span>Destinations</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-150 ${destOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {destOpen && (
              <div
                role="menu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[248px] rounded-2xl bg-white border border-line-subtle shadow-[0_18px_42px_rgba(37,33,58,0.12)] p-2 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigate('/destinations')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-brand-light transition-colors cursor-pointer"
                >
                  <div className="text-[14px] font-semibold text-ink-primary">Explore North Bengal</div>
                  <div className="text-[12px] text-ink-secondary">All hills, tea estates &amp; towns</div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigate('/destinations/darjeeling')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-brand-light transition-colors cursor-pointer"
                >
                  <div className="text-[14px] font-semibold text-ink-primary">Darjeeling Hills</div>
                  <div className="text-[12px] text-ink-secondary">Tiger Hill, Batasia Loop &amp; toy train</div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => navigate('/destinations/north-bengal')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-brand-light transition-colors cursor-pointer"
                >
                  <div className="text-[14px] font-semibold text-ink-primary">Offbeat North Bengal</div>
                  <div className="text-[12px] text-ink-secondary">Lamahatta, Tinchuley, Kalimpong &amp; Mirik</div>
                </button>
              </div>
            )}
          </div>

          <NavLink to="/packages" className={navLinkClass}>
            Packages
          </NavLink>
          <NavLink to="/build-your-trip" className={navLinkClass}>
            Build Your Trip
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    overHero
                      ? 'bg-white/15 hover:bg-white/25 text-white'
                      : 'bg-brand-light text-brand-dark hover:bg-brand-soft'
                  }`}
                >
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                to="/dashboard"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  overHero
                    ? 'text-white hover:bg-white/15'
                    : 'text-ink-primary hover:bg-brand-light'
                }`}
              >
                <UserIcon size={15} aria-hidden="true" />
                <span className="max-w-[110px] truncate">
                  {profile?.displayName?.split(' ')[0] || 'Account'}
                </span>
              </Link>
            </div>
          ) : (
            <Link
              to="/login"
              className={`px-3.5 py-2 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                overHero
                  ? 'text-white/95 hover:bg-white/15'
                  : 'text-ink-primary hover:bg-brand-light'
              }`}
            >
              Login
            </Link>
          )}

          <Link
            to="/book"
            className="px-5 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-medium shadow-[0_6px_20px_rgba(108,60,233,0.28)] transition-all hover:-translate-y-[1px] whitespace-nowrap shrink-0"
          >
            Book Your Trip
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors cursor-pointer shrink-0 ${
            overHero
              ? 'bg-white/18 text-white hover:bg-white/28'
              : 'bg-brand-light text-ink-primary hover:bg-brand-soft'
          }`}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-line-subtle shadow-[0_18px_40px_rgba(37,33,58,0.12)] px-5 py-5 max-h-[82svh] overflow-y-auto">
          <div className="flex flex-col space-y-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/destinations', label: 'Explore North Bengal' },
              { to: '/destinations/darjeeling', label: 'Darjeeling Hills' },
              { to: '/destinations/north-bengal', label: 'Offbeat North Bengal' },
              { to: '/packages', label: 'Tour Packages' },
              { to: '/build-your-trip', label: 'Build Your Own Trip' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
              { to: '/faq', label: 'FAQ' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="min-h-[44px] flex items-center px-3 rounded-xl text-[15px] font-medium text-ink-primary hover:bg-brand-light"
              >
                {item.label}
              </Link>
            ))}

            <div className="pt-3 mt-3 border-t border-line-subtle flex flex-col gap-2.5">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="min-h-[46px] flex items-center justify-center rounded-full border border-line-subtle text-ink-primary text-[14.5px] font-medium"
                  >
                    Customer Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="min-h-[46px] flex items-center justify-center rounded-full bg-brand-light text-brand-dark text-[14.5px] font-medium"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className="min-h-[46px] flex items-center justify-center rounded-full border border-line-subtle text-ink-primary text-[14.5px] font-medium"
                >
                  Login / Register
                </Link>
              )}
              <Link
                to="/book"
                className="min-h-[46px] flex items-center justify-center rounded-full bg-brand-purple text-white text-[14.5px] font-medium"
              >
                Book Your Trip
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
