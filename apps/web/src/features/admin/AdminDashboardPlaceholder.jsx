import React from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { tokenStorage } from '../../lib/tokenStorage';

export default function AdminDashboardPlaceholder() {
  const user = tokenStorage.getUser();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
          Super Admin Control Center ⚙️
        </h1>
        <p className="font-satoshi text-brand-muted text-sm mt-1">
          Master control — application routing, catalog management, commission approval
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <GlassCard>
          <div className="font-satoshi text-xs text-brand-muted uppercase font-bold tracking-wider">Applications</div>
          <div className="font-jakarta font-extrabold text-3xl text-brand-primary mt-2">0</div>
        </GlassCard>
        <GlassCard>
          <div className="font-satoshi text-xs text-brand-muted uppercase font-bold tracking-wider">Universities</div>
          <div className="font-jakarta font-extrabold text-3xl text-brand-text mt-2">0</div>
        </GlassCard>
        <GlassCard>
          <div className="font-satoshi text-xs text-brand-muted uppercase font-bold tracking-wider">Pending Agents</div>
          <div className="font-jakarta font-extrabold text-3xl text-amber-600 mt-2">0</div>
        </GlassCard>
        <GlassCard>
          <div className="font-satoshi text-xs text-brand-muted uppercase font-bold tracking-wider">Commissions Claimed</div>
          <div className="font-jakarta font-extrabold text-3xl text-brand-accent mt-2">৳0</div>
        </GlassCard>
      </div>
    </div>
  );
}
