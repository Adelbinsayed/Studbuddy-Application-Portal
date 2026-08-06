import React from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import GlassCard from './GlassCard';

/**
 * Match Score Panel Component
 * Displays AI Compatibility Match score percentage and criterion breakdown checklist.
 */
export default function MatchScorePanel({ matchResult, className = '' }) {
  if (!matchResult) return null;

  const { score = 0, breakdown = [] } = matchResult;

  // Determine score badge color
  let scoreBg = 'bg-brand-success/20 text-slate-900 border-brand-success';
  if (score < 50) scoreBg = 'bg-brand-alert/15 text-brand-alert border-brand-alert/30';
  else if (score < 75) scoreBg = 'bg-brand-accent/20 text-brand-text border-brand-accent';

  return (
    <GlassCard className={`p-6 border-brand-primary/20 space-y-6 ${className}`}>
      {/* Header & Score Circle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
            AI Compatibility Evaluation
          </div>
          <h3 className="font-jakarta font-bold text-xl text-brand-primary">Course Eligibility Match</h3>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-xl border font-jakarta font-extrabold text-2xl ${scoreBg}`}>
            {score}% Match
          </div>
        </div>
      </div>

      {/* Breakdown Checklist */}
      <div className="space-y-3">
        <h4 className="font-jakarta font-semibold text-xs text-brand-muted uppercase tracking-wider">
          Criteria Match Breakdown
        </h4>

        {breakdown.map((item, idx) => (
          <div
            key={idx}
            className="p-3.5 bg-brand-bgSubtle rounded-lg border border-brand-border flex items-start justify-between gap-4 text-xs font-satoshi"
          >
            <div className="space-y-1">
              <div className="font-jakarta font-bold text-brand-text text-sm flex items-center gap-2">
                {item.met ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-brand-alert shrink-0" />
                )}
                {item.criterion}
              </div>
              <div className="text-brand-muted pl-6">
                Required: <span className="font-medium text-brand-text">{item.required}</span>
              </div>
              <div className="text-brand-muted pl-6">
                Yours: <span className="font-medium text-brand-text">{item.yours}</span>
              </div>
            </div>

            <span
              className={`shrink-0 px-2.5 py-1 rounded-pill text-[11px] font-jakarta font-semibold ${
                item.met ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {item.met ? 'Criteria Met ✅' : 'Needs Review ⚠️'}
            </span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
