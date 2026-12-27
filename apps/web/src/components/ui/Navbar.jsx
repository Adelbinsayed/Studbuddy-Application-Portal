import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, LogOut, User as UserIcon, ChevronDown, Mail } from 'lucide-react';
import { Logo, MonoTag, DepartureButton } from './DepartureAtoms';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';
import { VISA_COUNTRIES } from '../../shared/utils';
import { useMailbox } from '../../shared/api/useMessages';

function MailboxNavLink({ active }) {
  const { data } = useMailbox();
  const unreadCount = (data?.threads || []).filter((t) => t.isUnread).length;
  return (
    <Link
      to={ROUTES.MAILBOX}
      data-active={active}
      className="u-sweep font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1 inline-flex items-center gap-1.5"
    >
      <Mail className="w-3.5 h-3.5 text-brand-primary" />
      <span>Mailbox</span>
      {unreadCount > 0 && (
        <span className="px-1.5 py-0.5 rounded-full bg-stampred text-paper font-mono text-[10px] font-bold leading-none animate-pulse">
          {unreadCount}
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visaDropdownOpen, setVisaDropdownOpen] = useState(false);
  const [mobileVisaAccordionOpen, setMobileVisaAccordionOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = tokenStorage.getUser();

  const handleLogout = () => {
    tokenStorage.clearAll();
    setMobileMenuOpen(false);
    navigate(ROUTES.LOGIN);
  };

  const handleNavigateDashboard = () => {
    setMobileMenuOpen(false);
    navigate(getDashboardRoute(user?.role));
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setVisaDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path));

  return (
    <>
      {/* Departure Hall Utility Strip */}
      <div className="bg-ink text-paper/80 border-b border-paper/10">
        <div className="max-w-[1240px] mx-auto px-5 h-9 flex items-center justify-between gap-4">
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase flex items-center gap-2 truncate">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber blink shrink-0" />
            <span className="hidden sm:inline">2026–27 intakes now boarding</span>
            <span className="sm:hidden">Intakes open</span>
            <span className="text-amber hidden md:inline">·</span>
            <span className="hidden md:inline text-paper/50">Dhaka ⇄ 7 countries</span>
          </p>
          <div className="flex items-center gap-5 font-mono text-[10px] tracking-[0.14em] uppercase">
            <a href="tel:+8801805758888" className="hover:text-amber transition-colors flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-amber" />
              +880 1805-758888
            </a>
            <a href="mailto:info@studybuddy.com" className="hidden lg:inline hover:text-amber transition-colors">
              info@studybuddy.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-50 bg-paper/95 backdrop-blur-md border-b transition-shadow duration-300 ${
          scrolled ? 'border-ink/15 shadow-[0_10px_30px_-18px_rgba(10,27,34,0.4)]' : 'border-transparent'
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-5 h-[74px] flex items-center justify-between gap-6">
          <Link to={ROUTES.HOME} aria-label="StudyBuddy home" className="focus:outline-none">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            <Link
              to={ROUTES.HOME}
              data-active={isActive('/')}
              className="u-sweep font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1"
            >
              Home
            </Link>

            <Link
              to={ROUTES.UNIVERSITIES}
              data-active={isActive('/universities')}
              className="u-sweep font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1"
            >
              Find Universities
            </Link>

            {/* Visa Guidelines Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setVisaDropdownOpen(!visaDropdownOpen)}
                data-active={pathname.startsWith('/guidelines')}
                className="u-sweep flex items-center gap-1.5 font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1 cursor-pointer"
              >
                <span>Visa Guidelines</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${visaDropdownOpen ? 'rotate-180 text-brand' : ''}`} />
              </button>

              {visaDropdownOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[360px] bg-paper border border-ink rounded-[12px] shadow-lift p-2.5 z-50">
                  <div className="px-3 pt-2 pb-2.5 border-b border-dashed border-ink/25 mb-1.5 flex items-center justify-between">
                    <MonoTag className="text-brand">Select target country</MonoTag>
                    <span className="font-mono text-[10px] text-ink-faint">{VISA_COUNTRIES.length} ROUTES</span>
                  </div>
                  <div className="grid grid-cols-1 gap-0.5 max-h-[340px] overflow-y-auto">
                    {VISA_COUNTRIES.map((c) => (
                      <Link
                        key={c.code}
                        to={ROUTES.GUIDELINES(c.code)}
                        onClick={() => setVisaDropdownOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-[8px] hover:bg-ink hover:text-paper transition-colors group"
                      >
                        <span className="text-[17px] leading-none">{c.flag}</span>
                        <span className="font-body font-semibold text-[13px]">Study in {c.name}</span>
                        <span className="ml-auto font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint group-hover:text-amber transition-colors">
                          Guide →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/services"
              data-active={isActive('/services')}
              className="u-sweep font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1"
            >
              Services
            </Link>

            {user?.role === 'student' && (
              <Link
                to={ROUTES.STUDENT_APPLICATIONS}
                data-active={isActive('/student/applications')}
                className="u-sweep font-body font-semibold text-[13.5px] text-ink-soft hover:text-ink transition-colors pb-1"
              >
                My Applications
              </Link>
            )}

            {user && <MailboxNavLink active={isActive('/mailbox')} />}
          </nav>

          {/* Desktop Right CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5">
                <DepartureButton variant="primary" size="sm" onClick={handleNavigateDashboard}>
                  <UserIcon className="w-3.5 h-3.5" />
                  Dashboard ({user.role})
                </DepartureButton>
                <button
                  onClick={handleLogout}
                  className="p-2.5 text-ink-soft hover:text-stampred rounded-[8px] border border-ink/20 hover:border-stampred transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <DepartureButton variant="ghost" size="sm" onClick={() => navigate(ROUTES.LOGIN)}>
                  Log In
                </DepartureButton>
                <DepartureButton variant="primary" size="sm" onClick={() => navigate(ROUTES.REGISTER)}>
                  Apply Now
                </DepartureButton>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href="tel:+8801805758888"
              className="p-2.5 text-ink bg-amber/25 rounded-[8px] border border-ink/20"
              aria-label="Call support"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 text-ink hover:bg-paper-deep rounded-[8px] min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end bg-ink/50 backdrop-blur-xs">
          <div className="w-[86%] max-w-sm bg-paper h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto border-l border-ink">
            <div>
              <div className="flex items-center justify-between border-b border-ink/15 pb-4 mb-6">
                <Logo />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-ink hover:bg-paper-deep rounded-[8px] min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                <Link to={ROUTES.HOME} onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[8px] font-display font-semibold text-xl text-ink hover:bg-paper-deep">
                  Home
                </Link>
                <Link to={ROUTES.UNIVERSITIES} onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[8px] font-display font-semibold text-xl text-ink hover:bg-paper-deep">
                  Find Universities
                </Link>

                <div>
                  <button
                    onClick={() => setMobileVisaAccordionOpen(!mobileVisaAccordionOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-3 rounded-[8px] font-display font-semibold text-xl text-ink hover:bg-paper-deep"
                  >
                    <span>Visa Guidelines</span>
                    <ChevronDown className={`w-5 h-5 transition-transform ${mobileVisaAccordionOpen ? 'rotate-180 text-brand' : ''}`} />
                  </button>
                  {mobileVisaAccordionOpen && (
                    <div className="pl-4 pr-2 py-2 space-y-1 bg-paper-warm rounded-[8px] border border-ink/15 mt-1">
                      {VISA_COUNTRIES.map((c) => (
                        <Link
                          key={c.code}
                          to={ROUTES.GUIDELINES(c.code)}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2.5 py-2 px-3 rounded-[6px] font-body text-xs font-semibold text-ink hover:text-brand"
                        >
                          <span>{c.flag}</span>
                          <span>Study in {c.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link to="/services" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[8px] font-display font-semibold text-xl text-ink hover:bg-paper-deep">
                  Services
                </Link>

                {user?.role === 'student' && (
                  <Link to={ROUTES.STUDENT_APPLICATIONS} onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[8px] font-display font-semibold text-xl text-ink hover:bg-paper-deep">
                    My Applications
                  </Link>
                )}
              </nav>
            </div>

            <div className="pt-6 border-t border-ink/15 space-y-2.5">
              {user ? (
                <>
                  <DepartureButton variant="primary" className="w-full" onClick={handleNavigateDashboard}>
                    Dashboard ({user.role})
                  </DepartureButton>
                  <DepartureButton variant="ghost" className="w-full" onClick={handleLogout}>
                    Log Out
                  </DepartureButton>
                </>
              ) : (
                <>
                  <DepartureButton variant="primary" className="w-full" onClick={() => { setMobileMenuOpen(false); navigate(ROUTES.REGISTER); }}>
                    Apply Now
                  </DepartureButton>
                  <DepartureButton variant="ghost" className="w-full" onClick={() => { setMobileMenuOpen(false); navigate(ROUTES.LOGIN); }}>
                    Log In
                  </DepartureButton>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
