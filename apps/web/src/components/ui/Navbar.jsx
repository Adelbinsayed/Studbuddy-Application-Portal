import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, LogOut, User as UserIcon } from 'lucide-react';
import GlassButton from './GlassButton';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
          <nav className="hidden md:flex items-center gap-8">
            <Link to={ROUTES.HOME} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Home
            </Link>
            <Link to={ROUTES.UNIVERSITIES} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Find Universities
            </Link>
            <Link to={ROUTES.GUIDELINES('Malaysia')} className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Visa Guidelines
            </Link>
            <Link to="/services" className="text-brand-text font-satoshi font-medium text-base hover:text-brand-primary transition-colors">
              Services
            </Link>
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

              <nav className="flex flex-col gap-4">
                <Link
                  to={ROUTES.HOME}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-md font-satoshi font-medium text-lg text-brand-text hover:bg-brand-bgSubtle"
                >
                  Home
                </Link>
                <Link
                  to={ROUTES.UNIVERSITIES}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-md font-satoshi font-medium text-lg text-brand-text hover:bg-brand-bgSubtle"
                >
                  Find Universities
                </Link>
                <Link
                  to={ROUTES.GUIDELINES('Malaysia')}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-md font-satoshi font-medium text-lg text-brand-text hover:bg-brand-bgSubtle"
                >
                  Visa Guidelines
                </Link>
                <Link
                  to="/services"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-4 rounded-md font-satoshi font-medium text-lg text-brand-text hover:bg-brand-bgSubtle"
                >
                  Services
                </Link>

                {user && (
                  <button
                    onClick={handleNavigateDashboard}
                    className="w-full text-left py-3 px-4 rounded-md font-satoshi font-bold text-lg text-brand-primary bg-brand-primary/10"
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
