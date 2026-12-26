import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, LogOut, User as UserIcon, ChevronDown, Globe2 } from 'lucide-react';
import GlassButton from './GlassButton';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';
import { VISA_COUNTRIES } from '../../shared/utils';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [visaDropdownOpen, setVisaDropdownOpen] = useState(false);
  const [mobileVisaAccordionOpen, setMobileVisaAccordionOpen] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const user = tokenStorage.getUser();

  const handleLogout = () => {
    tokenStorage.clearAll();
    setMobileMenuOpen(false);
    navigate(ROUTES.LOGIN);
  };

  const getDashboardRoute = () => {
    if (!user) return ROUTES.LOGIN;
    switch (user.role) {
      case 'student': return ROUTES.STUDENT_DASHBOARD;
      case 'agent': return ROUTES.AGENT_DASHBOARD;
      case 'university': return ROUTES.UNIVERSITY_INBOX;
      case 'admin': return ROUTES.ADMIN_DASHBOARD;
      default: return ROUTES.HOME;
    }
  };

  const handleNavigateDashboard = () => {
    setMobileMenuOpen(false);
    navigate(getDashboardRoute());
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setVisaDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#FCFDFB]/90 backdrop-blur-md border-b border-[#E2E8F0] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link to={ROUTES.HOME} className="flex items-center gap-2 group focus:outline-none py-1">
            <img
              src="/logo.png"
              alt="StudyBuddy Logo"
              className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7">
            <Link to={ROUTES.HOME} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Home
            </Link>
            
            <Link to={ROUTES.UNIVERSITIES} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Find Universities
            </Link>

            {/* Visa Guidelines Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setVisaDropdownOpen(!visaDropdownOpen)}
                className="flex items-center gap-1.5 text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors py-2 focus:outline-none"
              >
                <span>Visa Guidelines</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${visaDropdownOpen ? 'rotate-180 text-brand-primary' : ''}`} />
              </button>

              {visaDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-[#FCFDFB] rounded-xl shadow-2xl border border-brand-border p-2 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-jakarta font-bold text-brand-primary uppercase tracking-wider border-b border-brand-border/60 mb-1 flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-brand-accent" />
                    Select Target Country
                  </div>
                  
                  <div className="max-h-[340px] overflow-y-auto divide-y divide-brand-border/30">
                    {VISA_COUNTRIES.map((country) => (
                      <Link
                        key={country.code}
                        to={ROUTES.GUIDELINES(country.code)}
                        onClick={() => setVisaDropdownOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-satoshi font-semibold text-brand-text hover:bg-brand-primary/10 hover:text-brand-primary transition-colors"
                      >
                        <span className="text-base">{country.flag}</span>
                        <span>Study in {country.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link to="/services" className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Services
            </Link>

            {user?.role === 'student' && (
              <Link to={ROUTES.STUDENT_APPLICATIONS} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
                My Applications
              </Link>
            )}
          </nav>

          {/* Desktop Right CTAs */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="tel:+8801805758888"
              className="flex items-center gap-2 text-brand-text font-satoshi font-medium text-sm hover:text-brand-primary transition-colors py-2 px-3 rounded-md hover:bg-brand-bgSubtle"
            >
              <Phone className="w-4 h-4 text-brand-primary" />
              <span>+8801805758888</span>
            </a>

            {user ? (
              <div className="flex items-center gap-3">
                <GlassButton variant="primary" size="sm" onClick={handleNavigateDashboard}>
                  <UserIcon className="w-4 h-4 mr-2" />
                  Dashboard ({user.role})
                </GlassButton>
                <button
                  onClick={handleLogout}
                  className="p-2.5 text-brand-muted hover:text-brand-alert rounded-md hover:bg-brand-alert/10 transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <GlassButton variant="outline" size="sm" onClick={() => navigate(ROUTES.LOGIN)}>
                  Log In
                </GlassButton>
                <GlassButton variant="secondary" size="sm" onClick={() => navigate(ROUTES.REGISTER)}>
                  Apply Now
                </GlassButton>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href="tel:+8801805758888"
              className="p-2.5 text-brand-primary bg-brand-primary/10 rounded-md active:scale-95"
              aria-label="Call support"
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 text-brand-text hover:bg-brand-bgSubtle rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-[85%] max-w-sm bg-[#FCFDFB] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b border-brand-border pb-4 mb-6">
                <img src="/logo.png" alt="StudyBuddy Logo" className="h-9 w-auto object-contain" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-brand-text hover:bg-brand-bgSubtle rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                <Link
                  to={ROUTES.HOME}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-md font-satoshi font-medium text-base text-brand-text hover:bg-brand-bgSubtle"
                >
                  Home
                </Link>
                <Link
                  to={ROUTES.UNIVERSITIES}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-md font-satoshi font-medium text-base text-brand-text hover:bg-brand-bgSubtle"
                >
                  Find Universities
                </Link>

                {/* Mobile Visa Guidelines Accordion */}
                <div>
                  <button
                    onClick={() => setMobileVisaAccordionOpen(!mobileVisaAccordionOpen)}
                    className="w-full flex items-center justify-between py-2.5 px-4 rounded-md font-satoshi font-medium text-base text-brand-text hover:bg-brand-bgSubtle"
                  >
                    <span>Visa Guidelines</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileVisaAccordionOpen ? 'rotate-180 text-brand-primary' : ''}`} />
                  </button>

                  {mobileVisaAccordionOpen && (
                    <div className="pl-6 pr-2 py-2 space-y-1 bg-brand-bgSubtle/60 rounded-lg border border-brand-border/40 mt-1">
                      {VISA_COUNTRIES.map((country) => (
                        <Link
                          key={country.code}
                          to={ROUTES.GUIDELINES(country.code)}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2.5 py-2 px-3 rounded-md font-satoshi text-xs font-semibold text-brand-text hover:text-brand-primary"
                        >
                          <span>{country.flag}</span>
                          <span>Study in {country.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to="/services"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-4 rounded-md font-satoshi font-medium text-base text-brand-text hover:bg-brand-bgSubtle"
                >
                  Services
                </Link>
                {user?.role === 'student' && (
                  <Link
                    to={ROUTES.STUDENT_APPLICATIONS}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-4 rounded-md font-satoshi font-medium text-base text-brand-text hover:bg-brand-bgSubtle"
                  >
                    My Applications
                  </Link>
                )}

                {user && (
                  <button
                    onClick={handleNavigateDashboard}
                    className="w-full text-left py-3 px-4 rounded-md font-satoshi font-bold text-base text-brand-primary bg-brand-primary/10 mt-2"
                  >
                    My Dashboard ({user.role})
                  </button>
                )}
              </nav>
            </div>

            <div className="pt-6 border-t border-brand-border flex flex-col gap-3">
              <a
                href="tel:+8801805758888"
                className="flex items-center justify-center gap-2 py-3 bg-brand-bgSubtle rounded-md font-satoshi font-medium text-brand-text"
              >
                <Phone className="w-5 h-5 text-brand-primary" />
                <span>+8801805758888</span>
              </a>

              {user ? (
                <GlassButton variant="outline" fullWidth onClick={handleLogout}>
                  Log Out
                </GlassButton>
              ) : (
                <div className="flex flex-col gap-2">
                  <GlassButton variant="outline" fullWidth onClick={() => { setMobileMenuOpen(false); navigate(ROUTES.LOGIN); }}>
                    Log In
                  </GlassButton>
                  <GlassButton variant="secondary" fullWidth onClick={() => { setMobileMenuOpen(false); navigate(ROUTES.REGISTER); }}>
                    Apply Now
                  </GlassButton>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
