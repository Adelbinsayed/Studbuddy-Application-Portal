import React from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { ROUTES } from '../../lib/routes';
import { ShieldCheck, GraduationCap, Award, Building2 } from 'lucide-react';

export default function HomePagePlaceholder() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 px-4 overflow-hidden bg-gradient-to-b from-[#FCFDFB] via-[#F4F6F8] to-[#2D2D92]/5">
        <div className="max-w-6xl mx-auto text-center">
          
          {/* Intake Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-brand-primary text-brand-surface font-jakarta font-semibold text-xs tracking-wide uppercase mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
            January & September Intakes Open
          </div>

          <h1 className="font-jakarta font-extrabold text-4xl sm:text-5xl md:text-6xl text-brand-primary leading-[1.15] mb-6 max-w-4xl mx-auto">
            Study Abroad Without Leaving Home. Apply Online, Guaranteed.
          </h1>

          <p className="font-satoshi font-medium text-lg sm:text-xl text-brand-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Discover partner universities in Malaysia, UK, USA, Australia, and Europe. Check your AI match score, submit documents, and track your application 100% online.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Link to={ROUTES.REGISTER} className="w-full sm:w-auto">
              <GlassButton variant="secondary" size="lg" fullWidth>
                Apply Online Now
              </GlassButton>
            </Link>
            <Link to={ROUTES.UNIVERSITIES} className="w-full sm:w-auto">
              <GlassButton variant="outline" size="lg" fullWidth>
                Explore Universities
              </GlassButton>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Stat Callout Cards */}
      <section className="max-w-6xl mx-auto px-4 -mt-12 relative z-10 w-full mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="text-center p-5">
            <ShieldCheck className="w-8 h-8 text-brand-primary mx-auto mb-2" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">100%</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1">Visa Guidance</div>
          </GlassCard>

          <GlassCard className="text-center p-5">
            <Award className="w-8 h-8 text-brand-accent mx-auto mb-2" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">Up to 50%</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1">Scholarships</div>
          </GlassCard>

          <GlassCard className="text-center p-5">
            <Building2 className="w-8 h-8 text-brand-primary mx-auto mb-2" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">50+</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1">Partner Universities</div>
          </GlassCard>

          <GlassCard className="text-center p-5">
            <GraduationCap className="w-8 h-8 text-brand-success mx-auto mb-2" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">10,000+</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1">Students Guided</div>
          </GlassCard>
        </div>
      </section>
    </div>
  );
}
