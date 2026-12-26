import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import { tokenStorage } from '../../lib/tokenStorage';

export default function Footer() {
  const isLoggedIn = Boolean(tokenStorage.getUser() && tokenStorage.getAccessToken());
  return (
    <footer className="bg-brand-text text-brand-surface border-t border-brand-text pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gray-800">
          
          {/* Column 1: Brand & Contact */}
          <div className="flex flex-col gap-4">
            <Link to={ROUTES.HOME} className="inline-block">
              <img
                src="/logo.png"
                alt="StudyBuddy Logo"
                className="h-11 w-auto object-contain bg-white/90 p-1.5 rounded-md"
              />
            </Link>
            <p className="font-satoshi text-sm text-gray-300 leading-relaxed">
              Empowering Bangladeshi students to study abroad through transparent, digital-first university matching and guidance.
            </p>
            <div className="flex flex-col gap-2 text-sm text-gray-300 font-satoshi mt-2">
              <a href="tel:+8801805758888" className="flex items-center gap-2 hover:text-brand-accent transition-colors">
                <Phone className="w-4 h-4 text-brand-accent" />
                <span>+8801805758888</span>
              </a>
              <a href="mailto:info@studybuddy.com" className="flex items-center gap-2 hover:text-brand-accent transition-colors">
                <Mail className="w-4 h-4 text-brand-accent" />
                <span>info@studybuddy.com</span>
              </a>
            </div>
          </div>

          {/* Column 2: Top Destinations */}
          <div>
            <h4 className="font-jakarta font-bold text-base text-white uppercase tracking-wider mb-4">
              Top Destinations
            </h4>
            <ul className="flex flex-col gap-2.5 font-satoshi text-sm text-gray-300">
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=Malaysia`} className="hover:text-brand-accent transition-colors">Study in Malaysia</Link></li>
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=Australia`} className="hover:text-brand-accent transition-colors">Study in Australia</Link></li>
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=China`} className="hover:text-brand-accent transition-colors">Study in China</Link></li>
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=South Korea`} className="hover:text-brand-accent transition-colors">Study in South Korea</Link></li>
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=Hungary`} className="hover:text-brand-accent transition-colors">Study in Hungary</Link></li>
              <li><Link to={`${ROUTES.UNIVERSITIES}?country=Lithuania`} className="hover:text-brand-accent transition-colors">Study in Lithuania</Link></li>
            </ul>
          </div>

          {/* Column 3: Student Resources */}
          <div>
            <h4 className="font-jakarta font-bold text-base text-white uppercase tracking-wider mb-4">
              Student Resources
            </h4>
            <ul className="flex flex-col gap-2.5 font-satoshi text-sm text-gray-300">
              <li><Link to={ROUTES.UNIVERSITIES} className="hover:text-brand-accent transition-colors">University Selection</Link></li>
              <li><Link to={ROUTES.GUIDELINES('Malaysia')} className="hover:text-brand-accent transition-colors">Visa Guidelines</Link></li>
              <li><Link to={isLoggedIn ? ROUTES.UNIVERSITIES : ROUTES.REGISTER} className="hover:text-brand-accent transition-colors">Credit Transfer Check</Link></li>
              <li><Link to={isLoggedIn ? ROUTES.UNIVERSITIES : ROUTES.REGISTER} className="hover:text-brand-accent transition-colors">Scholarship Finder</Link></li>
            </ul>
          </div>

          {/* Column 4: Office Locations */}
          <div>
            <h4 className="font-jakarta font-bold text-base text-white uppercase tracking-wider mb-4">
              Office Locations
            </h4>
            <div className="flex flex-col gap-4 font-satoshi text-sm text-gray-300">
              <div>
                <div className="flex items-center gap-2 text-white font-semibold mb-1">
                  <MapPin className="w-4 h-4 text-brand-accent" />
                  Dhaka Office
                </div>
                <p className="text-gray-400 text-xs pl-6">House #12, Road #04, Dhanmondi, Dhaka-1205</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-white font-semibold mb-1">
                  <MapPin className="w-4 h-4 text-brand-accent" />
                  Chattogram Office
                </div>
                <p className="text-gray-400 text-xs pl-6">Agrabad Commercial Area, Chattogram-4100</p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 font-satoshi gap-4">
          <p>© {new Date().getFullYear()} StudyBuddy. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to={ROUTES.GUIDELINES('Malaysia')} className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to={ROUTES.GUIDELINES('Australia')} className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
