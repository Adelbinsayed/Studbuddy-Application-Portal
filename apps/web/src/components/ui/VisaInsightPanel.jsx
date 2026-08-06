import React from 'react';
import { ShieldCheck, AlertTriangle, Info } from 'lucide-react';
import GlassCard from './GlassCard';

/**
 * Visa Insight Panel Component
 * Displays Visa probability band (High/Medium/Low), risk factors list,
 * and ALWAYS renders the legal compliance disclaimer prominently.
 */
export default function VisaInsightPanel({ visaPrediction, className = '' }) {
  if (!visaPrediction) return null;

  const { band = 'Medium', riskFactors = [], disclaimer = '' } = visaPrediction;

  const bandConfig = {
    High: { color: 'bg-emerald-100 text-emerald-900 border-emerald-300', label: 'High Probability' },
    Medium: { color: 'bg-amber-100 text-amber-900 border-amber-300', label: 'Moderate Band' },
    Low: { color: 'bg-red-100 text-red-900 border-red-300', label: 'High Risk Factor' },
  };

  const currentBand = bandConfig[band] || bandConfig.Medium;

  return (
    <GlassCard className={`p-6 border-brand-primary/20 space-y-5 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Embassies & Visa Pattern Estimate
          </div>
          <h3 className="font-jakarta font-bold text-xl text-brand-primary">Visa Approval Band</h3>
        </div>

        <div className={`px-4 py-2 rounded-xl border font-jakarta font-bold text-sm ${currentBand.color}`}>
          {currentBand.label}
        </div>
      </div>

      {/* Identified Risk Factors */}
      <div className="space-y-2">
        <h4 className="font-jakarta font-semibold text-xs text-brand-muted uppercase tracking-wider">
          Identified Risk Factors
        </h4>

        {riskFactors.length === 0 ? (
          <p className="text-xs font-satoshi text-emerald-700 bg-emerald-50 p-3 rounded-md border border-emerald-200">
            No major risk factors detected. Academic & financial proof profile meets standard embassy expectations.
          </p>
        ) : (
          <div className="space-y-2">
            {riskFactors.map((risk, idx) => (
              <div
                key={idx}
                className="p-3 bg-amber-50 rounded-md border border-amber-200 flex items-start gap-2.5 text-xs font-satoshi text-amber-900"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{risk}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prominent Legal Compliance Disclaimer */}
      <div className="p-4 bg-brand-bgSubtle rounded-lg border border-brand-border flex items-start gap-3 text-xs font-satoshi text-brand-muted leading-relaxed">
        <Info className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
        <div>
          <strong className="text-brand-text font-semibold block mb-0.5">Official Compliance Notice:</strong>
          {disclaimer || 'Estimates are based on historical visa approval patterns for Bangladeshi applicants and do not guarantee visa issuance. Final approval rests solely with the destination embassy.'}
        </div>
      </div>
    </GlassCard>
  );
}
