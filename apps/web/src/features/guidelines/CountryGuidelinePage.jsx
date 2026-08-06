import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, FileText, Clock, DollarSign, CheckSquare, ArrowLeft } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { useGuidelines } from '../../shared/api/useUniversities';
import { ROUTES } from '../../lib/routes';

export default function CountryGuidelinePage() {
  const { country = 'Malaysia' } = useParams();
  const { data: guideline, isLoading } = useGuidelines(country);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <GlassCard className="animate-pulse p-12 space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      
      {/* Back Link */}
      <Link to={ROUTES.UNIVERSITIES} className="inline-flex items-center gap-2 font-satoshi text-sm text-brand-primary hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to University Search
      </Link>

      <div className="space-y-8">
        
        {/* Header */}
        <div className="text-center sm:text-left border-b border-brand-border pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-3">
            <ShieldCheck className="w-4 h-4" />
            Official Visa & Admission Guide
          </div>
          <h1 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary">
            Study in {country} — Guidelines for Bangladeshi Students
          </h1>
          <p className="font-satoshi text-brand-muted text-sm sm:text-base mt-2">
            Step-by-step visa procedure, document checklist, and living cost guidelines.
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassCard className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-satoshi text-brand-muted uppercase block font-semibold">Processing Time</span>
              <span className="font-jakarta font-bold text-lg text-brand-text">{guideline?.estimatedProcessingTime || '4–8 Weeks'}</span>
            </div>
          </GlassCard>

          <GlassCard className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-accent/20 flex items-center justify-center text-brand-text shrink-0">
              <DollarSign className="w-6 h-6 text-brand-primary" />
            </div>
            <div>
              <span className="text-xs font-satoshi text-brand-muted uppercase block font-semibold">Monthly Living Cost</span>
              <span className="font-jakarta font-bold text-lg text-brand-text">{guideline?.livingCostSummary || 'Varies by city'}</span>
            </div>
          </GlassCard>
        </div>

        {/* Visa Process Summary */}
        <GlassCard className="p-8 space-y-4">
          <h2 className="font-jakarta font-bold text-2xl text-brand-primary flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Visa Application Procedure
          </h2>
          <p className="font-satoshi text-brand-text text-base leading-relaxed">
            {guideline?.visaProcessSummary}
          </p>
        </GlassCard>

        {/* Document Checklist */}
        <GlassCard className="p-8 space-y-6">
          <h2 className="font-jakarta font-bold text-2xl text-brand-primary flex items-center gap-2">
            <CheckSquare className="w-6 h-6" />
            Required Document Checklist
          </h2>
          <div className="space-y-3">
            {guideline?.documentChecklist?.map((doc, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-brand-bgSubtle rounded-lg border border-brand-border">
                <input type="checkbox" className="mt-1 w-4 h-4 text-brand-primary rounded accent-brand-primary" />
                <span className="font-satoshi text-sm text-brand-text font-medium">{doc}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* CTA Banner */}
        <GlassCard className="p-8 text-center bg-brand-primary text-brand-surface space-y-4">
          <h3 className="font-jakarta font-extrabold text-2xl text-white">
            Ready to Start Your {country} Application?
          </h3>
          <p className="font-satoshi text-sm text-gray-200 max-w-xl mx-auto">
            Apply online through StudyBuddy. Our automated system checks your eligibility and guides you through every step.
          </p>
          <Link to={ROUTES.UNIVERSITIES} className="inline-block pt-2">
            <GlassButton variant="secondary" size="lg">
              Explore {country} Universities
            </GlassButton>
          </Link>
        </GlassCard>

      </div>
    </div>
  );
}
