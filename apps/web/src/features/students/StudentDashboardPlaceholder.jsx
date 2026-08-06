import React from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { tokenStorage } from '../../lib/tokenStorage';

export default function StudentDashboardPlaceholder() {
  const user = tokenStorage.getUser();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
          Welcome, {user?.fullName || 'Student'} 🎓
        </h1>
        <p className="font-satoshi text-brand-muted text-sm mt-1">
          Track your university applications and check match scores
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard>
          <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2">Profile Status</h3>
          <p className="font-satoshi text-sm text-brand-muted mb-4">Complete your profile to unlock AI match scoring</p>
          <div className="w-full bg-brand-bgSubtle h-3 rounded-pill overflow-hidden">
            <div className="bg-brand-accent h-full w-[40%]" />
          </div>
          <span className="font-satoshi text-xs font-semibold text-brand-primary mt-2 block">40% Complete</span>
        </GlassCard>

        <GlassCard>
          <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2">My Applications</h3>
          <div className="font-jakarta font-extrabold text-3xl text-brand-primary mb-1">0</div>
          <p className="font-satoshi text-xs text-brand-muted">Active applications</p>
        </GlassCard>

        <GlassCard>
          <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2">Visa Guidance</h3>
          <p className="font-satoshi text-xs text-brand-muted leading-relaxed">
            100% online guidance for Bangladesh applicants. No office visit required.
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
