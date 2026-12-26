import React, { useState } from 'react';
import { Home, Shield, Car, PhoneCall, Sparkles, Phone } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import EmptyState from '../../components/ui/EmptyState';
import { useServices } from '../../shared/api/useServices';
import { formatBDT, DESTINATIONS } from '../../shared/utils';

export default function ServicesMarketplacePage() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');

  const { data: services = [], isLoading } = useServices({
    category: selectedCategory,
    country: selectedCountry,
  });

  const categories = [
    { key: '', label: 'All Services', icon: Sparkles },
    { key: 'hostel', label: 'Hostels', icon: Home },
    { key: 'housing', label: 'Housing', icon: Home },
    { key: 'insurance', label: 'Health Insurance', icon: Shield },
    { key: 'pickup', label: 'Airport Pickup', icon: Car },
  ];

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="border-b border-brand-border pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-2">
          <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
          Zero Storage Fee Showcase Platform
        </div>
        <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
          Services & Student Support Marketplace
        </h1>
        <p className="font-satoshi text-brand-muted text-sm mt-1">
          Verified student accommodations, overseas health cover, and arrival pickup for Bangladeshi students
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-pill font-jakarta font-semibold text-xs transition-all min-h-[44px] ${
                isSelected
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'bg-brand-surface text-brand-text border border-brand-border hover:bg-brand-bgSubtle'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Country Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 border-b border-brand-border pb-4">
        <span className="font-satoshi text-xs text-brand-muted font-bold mr-2 uppercase">Destination:</span>
        <button
          onClick={() => setSelectedCountry('')}
          className={`py-1.5 px-3 rounded-md font-satoshi text-xs font-semibold border transition-all ${
            !selectedCountry ? 'bg-brand-accent text-brand-text border-brand-accent' : 'bg-brand-surface text-brand-muted border-brand-border'
          }`}
        >
          All Countries
        </button>
        {DESTINATIONS.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCountry(c)}
            className={`py-1.5 px-3 rounded-md font-satoshi text-xs font-semibold border transition-all ${
              selectedCountry === c ? 'bg-brand-accent text-brand-text border-brand-accent' : 'bg-brand-surface text-brand-muted border-brand-border'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} className="animate-pulse p-6 h-64" />
          ))}
        </div>
      )}

      {/* Service Listings Grid */}
      {!isLoading && services.length === 0 && (
        <GlassCard className="p-6">
          <EmptyState
            icon={Sparkles}
            title="No Services Match Your Filter"
            description="Try clearing the category or destination country filter to view all available student support services."
            action={
              <GlassButton
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory('');
                  setSelectedCountry('');
                }}
              >
                Reset Filters
              </GlassButton>
            }
          />
        </GlassCard>
      )}

      {!isLoading && services.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((listing) => (
            <GlassCard key={listing._id} hoverEffect className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-block px-2.5 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs">
                    {listing.country} • {listing.category.toUpperCase()}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Free Showcase
                  </span>
                </div>

                <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2 line-clamp-2">
                  {listing.title}
                </h3>

                <p className="font-satoshi text-xs text-brand-muted line-clamp-3 leading-relaxed mb-4">
                  {listing.description}
                </p>

                <div className="p-3 bg-brand-bgSubtle rounded-lg border border-brand-border text-xs font-satoshi space-y-1">
                  <div className="text-brand-muted">Provider: <strong className="text-brand-text">{listing.providerName}</strong></div>
                  <div className="text-brand-muted">Estimated Rate: <strong className="text-emerald-700 font-bold">{formatBDT(listing.priceBDT)}</strong></div>
                </div>
              </div>

              <a href={`tel:${listing.contactPhone || '+8801805758888'}`}>
                <GlassButton variant="secondary" size="sm" fullWidth>
                  <Phone className="w-4 h-4 mr-2" />
                  Contact Support Line
                </GlassButton>
              </a>
            </GlassCard>
          ))}
        </div>
      )}

    </div>
  );
}
