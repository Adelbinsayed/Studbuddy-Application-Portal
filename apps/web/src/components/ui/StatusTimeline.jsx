import React from 'react';
import { CheckCircle2, Clock, FileText, Gift, Award, ShieldCheck, GraduationCap } from 'lucide-react';

/**
 * Status Timeline Component
 * Horizontal on desktop (flex-row), Vertical on mobile (flex-col).
 * Reused across student dashboard, application detail, and emails.
 */
export default function StatusTimeline({ currentStatus = 'SUBMITTED', className = '' }) {
  const steps = [
    { key: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
    { key: 'UNDER_REVIEW', label: 'Under Review', icon: Clock },
    { key: 'DOCS_REQUESTED', label: 'Docs Required', icon: FileText },
    { key: 'OFFER_RECEIVED', label: 'Offer Received', icon: Gift },
    { key: 'ACCEPTED', label: 'Accepted', icon: Award },
    { key: 'VISA_STAGE', label: 'Visa Stage', icon: ShieldCheck },
    { key: 'ENROLLED', label: 'Enrolled', icon: GraduationCap },
  ];

  const statusOrder = steps.map((s) => s.key);
  const currentIndex = statusOrder.indexOf((currentStatus || 'SUBMITTED').toUpperCase());

  return (
    <div className={`w-full font-satoshi ${className}`}>
      {/* Desktop View: Horizontal Row */}
      <div className="hidden md:flex items-center justify-between relative">
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-brand-border -translate-y-1/2 z-0" />
        <div
          className="absolute top-1/2 left-0 h-1 bg-brand-primary -translate-y-1/2 z-0 transition-all duration-300"
          style={{ width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  isCurrent
                    ? 'bg-brand-accent text-brand-text ring-4 ring-brand-accent/30 scale-110 shadow-md'
                    : isDone
                    ? 'bg-brand-primary text-brand-surface'
                    : 'bg-brand-surface text-brand-muted border-2 border-brand-border'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`mt-2 text-xs font-jakarta whitespace-nowrap text-center ${
                  isCurrent ? 'font-bold text-brand-primary' : isDone ? 'font-semibold text-brand-text' : 'text-brand-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile View: Vertical Column */}
      <div className="flex md:hidden flex-col gap-4 relative pl-4 border-l-2 border-brand-border">
        {steps.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex items-center gap-3 relative">
              <div
                className={`-ml-[25px] w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
                  isCurrent
                    ? 'bg-brand-accent text-brand-text ring-4 ring-brand-accent/30 shadow-md'
                    : isDone
                    ? 'bg-brand-primary text-brand-surface'
                    : 'bg-brand-surface text-brand-muted border-2 border-brand-border'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span
                  className={`text-sm font-jakarta ${
                    isCurrent ? 'font-bold text-brand-primary' : isDone ? 'font-semibold text-brand-text' : 'text-brand-muted'
                  }`}
                >
                  {step.label}
                </span>
                {isCurrent && <span className="text-[11px] text-brand-accent font-semibold">Current Pipeline Stage</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
