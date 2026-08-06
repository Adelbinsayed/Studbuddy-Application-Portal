import React from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { tokenStorage } from '../../lib/tokenStorage';

export default function UniversityDashboardPlaceholder() {
  const user = tokenStorage.getUser();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
          University Admissions Portal 🏛️
        </h1>
        <p className="font-satoshi text-brand-muted text-sm mt-1">
          Review routed student applications and issue offer letters
        </p>
      </div>

      <GlassCard>
        <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2">Application Queue</h3>
        <p className="font-satoshi text-sm text-brand-muted">No routed applications pending review.</p>
      </GlassCard>
    </div>
  );
}
