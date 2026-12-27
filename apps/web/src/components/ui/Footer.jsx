import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import { Logo, MonoTag } from './DepartureAtoms';
import { ROUTES } from '../../lib/routes';
import { tokenStorage } from '../../lib/tokenStorage';

export default function Footer() {
  const isLoggedIn = Boolean(tokenStorage.getUser() && tokenStorage.getAccessToken());
  const dests = ['Malaysia', 'Australia', 'China', 'South Korea', 'Hungary', 'Lithuania', 'Finland'];

  return (
    <footer className="bg-ink text-paper relative overflow-hidden noise">
      <div className="absolute -bottom-10 -right-6 opacity-[0.05] pointer-events-none select-none" aria-hidden="true">
        <span className="font-display italic font-semibold text-[9rem] md:text-[11rem] leading-none whitespace-nowrap">
          StudyBuddy
        </span>
      </div>

      <div className="max-w-[1240px] mx-auto px-5 pt-16 pb-10 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-12 pb-12 border-b border-paper/15">
          {/* Column 1: Brand & Contact */}
          <div className="flex flex-col gap-5">
            <Logo dark />
            <p className="text-[13.5px] leading-relaxed text-paper/65 max-w-xs">
              Empowering Bangladeshi students to study abroad through transparent,
              digital-first university matching and guidance.
            </p>
            <div className="flex flex-col gap-2.5 text-[13.5px] text-paper/75">
              <a href="tel:+8801805758888" className="flex items-center gap-2.5 hover:text-amber transition-colors w-fit">
                <span className="w-7 h-7 grid place-items-center rounded-[6px] bg-paper/10 text-amber">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                +880 1805-758888
              </a>
              <a href="mailto:info@studybuddy.com" className="flex items-center gap-2.5 hover:text-amber transition-colors w-fit">
                <span className="w-7 h-7 grid place-items-center rounded-[6px] bg-paper/10 text-amber">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                info@studybuddy.com
              </a>
            </div>
          </div>

          {/* Column 2: Top Destinations */}
          <div>
            <MonoTag className="text-amber">Top destinations</MonoTag>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-paper/70">
              {dests.map((d) => (
                <li key={d}>
                  <Link to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(d)}`} className="hover:text-amber transition-colors">
                    Study in {d}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Student Resources */}
          <div>
            <MonoTag className="text-amber">Student resources</MonoTag>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-paper/70">
              <li><Link to={ROUTES.UNIVERSITIES} className="hover:text-amber transition-colors">University selection</Link></li>
              <li><Link to={ROUTES.GUIDELINES('Malaysia')} className="hover:text-amber transition-colors">Visa guidelines</Link></li>
              <li><Link to={ROUTES.COMPARE} className="hover:text-amber transition-colors">Compare universities</Link></li>
              <li><Link to="/services" className="hover:text-amber transition-colors">Student support marketplace</Link></li>
              <li><Link to={isLoggedIn ? ROUTES.UNIVERSITIES : ROUTES.REGISTER} className="hover:text-amber transition-colors">Scholarship finder</Link></li>
            </ul>
          </div>

          {/* Column 4: Office Locations */}
          <div>
            <MonoTag className="text-amber">Office locations</MonoTag>
            <div className="mt-4 flex flex-col gap-4 text-[13.5px]">
              <div>
                <p className="font-semibold text-paper flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber" />
                  Chattogram Office
                </p>
                <p className="text-paper/55 text-[12.5px] mt-1 pl-5">
                  85/A, Saleh Noor Bhaban, Chatteshwari Road, Chawkbazar, Chattogram
                </p>
              </div>
              <div>
                <p className="font-semibold text-paper flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber" />
                  Dhaka Office
                </p>
                <p className="text-paper/55 text-[12.5px] mt-1 pl-5">House #12, Road #04, Dhanmondi, Dhaka-1205</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-paper/40">
            © {new Date().getFullYear()} StudyBuddy · All rights reserved
          </p>
          <div className="flex items-center gap-6 text-[12.5px] text-paper/55">
            <Link to={ROUTES.GUIDELINES('Malaysia')} className="hover:text-paper transition-colors">Privacy Policy</Link>
            <Link to={ROUTES.GUIDELINES('Australia')} className="hover:text-paper transition-colors">Terms of Service</Link>
            <span className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] text-paper/35 tracking-[0.18em] uppercase">
              DAC <span className="text-amber">✈</span> WORLD
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
