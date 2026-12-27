import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home as HomeIcon, Shield, Plane, Sparkles, Phone } from 'lucide-react';
import { Barcode, DepartureLinkButton, MonoTag, Reveal, Stamp } from '../../components/ui/DepartureAtoms';
import { useServices } from '../../shared/api/useServices';
import { formatBDT, DESTINATIONS, getCountryImage } from '../../shared/utils';
import { ROUTES } from '../../lib/routes';

const CATEGORIES = [
  { key: '', label: 'All Services', icon: Sparkles },
  { key: 'hostel', label: 'Hostels', icon: Building2 },
  { key: 'housing', label: 'Housing', icon: HomeIcon },
  { key: 'insurance', label: 'Health Insurance', icon: Shield },
  { key: 'pickup', label: 'Airport Pickup', icon: Plane },
];

/**
 * Student Services Marketplace (/services)
 * Zero-storage-fee showcase of verified student hostels, health insurance, and airport pickup.
 */
export default function ServicesMarketplacePage() {
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const { data: listings = [], isLoading } = useServices({ category, country });

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-[1240px] mx-auto px-5 pt-10 pb-28">
        <Reveal className="mb-10">
          <p className="font-mono text-[10.5px] tracking-[0.24em] uppercase text-ink-faint flex items-center gap-2">
            <Link to={ROUTES.HOME} className="hover:text-brand-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-brand-primary">Services</span>
          </p>
          <div className="flex flex-wrap items-end justify-between gap-6 mt-3">
            <div className="max-w-xl">
              <h1 className="font-display font-semibold text-[clamp(2.1rem,4.4vw,3.2rem)] leading-[1.05] tracking-tight">
                Student support <em className="italic text-brand-primary">marketplace.</em>
              </h1>
              <p className="text-[14.5px] text-ink-soft leading-relaxed mt-3">
                Verified student accommodations, overseas health cover, and arrival pickup for
                Bangladeshi students — a zero-storage-fee showcase from vetted providers.
              </p>
            </div>
            <div className="hidden md:block">
              <Stamp tone="amber" rotate={5} className="!text-[11px]">
                Zero storage fee
              </Stamp>
            </div>
          </div>
        </Reveal>

        {/* Sticky Filter Ticket */}
        <Reveal className="bg-paper border border-ink rounded-[14px] shadow-ticket p-4 sm:p-5 space-y-3.5 sticky top-[86px] z-30 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`h-10 px-4 rounded-[9px] border font-bold text-[12.5px] flex items-center gap-2 transition-all cursor-pointer ${
                    category === cat.key
                      ? 'bg-brand-primary text-paper border-brand-primary'
                      : 'border-ink/25 text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-dashed border-ink/15">
            <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint mr-2">
              Destination:
            </span>
            <button
              type="button"
              onClick={() => setCountry('')}
              className={`h-8 px-3 rounded-full border text-[11.5px] font-bold transition-all cursor-pointer ${
                country === '' ? 'bg-amber text-ink border-ink' : 'border-ink/25 text-ink-soft hover:border-ink'
              }`}
            >
              All countries
            </button>
            {DESTINATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setCountry(d)}
                className={`h-8 px-3 rounded-full border text-[11.5px] font-bold transition-all cursor-pointer ${
                  country === d ? 'bg-amber text-ink border-ink' : 'border-ink/25 text-ink-soft hover:border-ink'
                }`}
              >
                {d}
              </button>
            ))}
            <span className="ml-auto font-mono text-[10px] text-ink-faint hidden sm:inline">
              {listings.length} LISTED
            </span>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 bg-paper border border-ink/20 rounded-[12px] animate-pulse" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="border border-dashed border-ink/30 rounded-[14px] p-14 text-center bg-paper">
            <p className="font-display font-semibold text-[1.5rem] text-ink">
              Nothing listed for this route yet.
            </p>
            <p className="text-[13.5px] text-ink-soft mt-2">
              Try another category or country — new providers are verified weekly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((listing, i) => (
              <Reveal key={listing._id} delay={(i % 3) * 80} className="h-full">
                <article className="group h-full flex flex-col bg-paper border border-ink rounded-[12px] overflow-hidden shadow-ticket hover:shadow-lift hover:-translate-y-1 transition-all duration-300">
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={getCountryImage(listing.country)}
                      alt={listing.country}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-ink/10" />
                    <div className="absolute bottom-2.5 left-4 flex items-center gap-2">
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-amber font-semibold">
                        {listing.city ? `${listing.city} · ` : ''}
                        {listing.country}
                      </span>
                    </div>
                    <div className="absolute top-2.5 right-3">
                      <Stamp tone="green" rotate={5} className="!text-[8.5px] !px-2 !py-0.5">
                        Verified
                      </Stamp>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ink-faint">
                      {listing.category} · {listing.providerName}
                    </p>
                    <h3 className="font-display font-semibold text-[1.2rem] leading-snug text-ink mt-1.5">
                      {listing.title}
                    </h3>
                    <p className="text-[12.5px] text-ink-soft leading-relaxed mt-2 line-clamp-2">
                      {listing.description}
                    </p>

                    <div className="mt-auto pt-4 border-t border-dashed border-ink/20 flex items-center justify-between gap-3">
                      <p className="font-mono font-bold text-[15px] text-ink">
                        {formatBDT(listing.priceBDT)}
                        <span className="text-[10.5px] text-ink-faint font-medium">
                          {listing.category === 'insurance'
                            ? '/yr'
                            : listing.category === 'pickup'
                            ? ' one-time'
                            : '/mo'}
                        </span>
                      </p>
                      <a
                        href={`tel:${listing.contactPhone || '+8801805758888'}`}
                        className="h-9 px-3.5 rounded-[8px] bg-ink text-paper font-bold text-[12px] hover:bg-brand-primary transition-colors inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Contact →
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal
          delay={150}
          className="mt-12 bg-paper-warm border border-dashed border-ink/30 rounded-[14px] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 justify-between"
        >
          <div className="flex items-start gap-4">
            <Barcode className="h-10 w-14 text-ink/50 shrink-0" bars={12} />
            <div>
              <p className="font-display font-semibold text-[1.3rem] leading-tight text-ink">
                Run a student service?
              </p>
              <p className="text-[13px] text-ink-soft mt-1.5 max-w-md">
                Join the verified showcase — zero storage fee, students contact you directly.
              </p>
            </div>
          </div>
          <DepartureLinkButton to={ROUTES.LOGIN} variant="ink" size="md" className="shrink-0">
            Apply as provider →
          </DepartureLinkButton>
        </Reveal>
      </div>
    </div>
  );
}
