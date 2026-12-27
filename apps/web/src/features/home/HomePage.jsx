import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, GraduationCap, Award, Building2, ChevronRight, Globe2, Calendar, MapPin, Sparkles, Search } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { ROUTES, getDashboardRoute } from '../../lib/routes';
import { tokenStorage } from '../../lib/tokenStorage';
import { DESTINATIONS, SUBJECTS } from '../../shared/utils';

export default function HomePage() {
  const navigate = useNavigate();
  const user = tokenStorage.getUser();
  const isLoggedIn = Boolean(user && tokenStorage.getAccessToken());
  const [heroCountry, setHeroCountry] = useState('');
  const [heroLevel, setHeroLevel] = useState('');
  const [heroSubject, setHeroSubject] = useState('');
  const [heroMaxIelts, setHeroMaxIelts] = useState('');

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroCountry) params.set('country', heroCountry);
    if (heroLevel) params.set('level', heroLevel);
    if (heroSubject) params.set('subject', heroSubject);
    if (heroMaxIelts) params.set('maxIelts', heroMaxIelts);
    navigate(`${ROUTES.UNIVERSITIES}?${params.toString()}`);
  };
  return (
    <div className="flex flex-col min-h-screen bg-[#FCFDFB]">
      
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-24 md:pt-20 md:pb-36 px-4 overflow-hidden bg-gradient-to-br from-[#FCFDFB] via-[#F4F6F8] to-[#2D2D92]/10 border-b border-brand-border">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          
          {/* Intake Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-brand-primary text-brand-surface font-jakarta font-semibold text-xs tracking-wide uppercase mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-brand-accent animate-pulse" />
            January & September 2026 Intakes Open
          </div>

          <h1 className="font-jakarta font-extrabold text-4xl sm:text-5xl md:text-6xl text-brand-primary leading-[1.12] mb-6 max-w-4xl mx-auto tracking-tight">
            Study Abroad Without Leaving Home. Apply Online, Guaranteed.
          </h1>

          <p className="font-satoshi font-medium text-lg sm:text-xl text-brand-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Discover partner universities in Malaysia, UK, USA, Australia, and Europe. Check your AI compatibility score, submit documents, and track your application 100% online.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Link to={isLoggedIn ? getDashboardRoute(user.role) : ROUTES.REGISTER} className="w-full sm:w-auto">
              <GlassButton variant="secondary" size="lg" fullWidth>
                {isLoggedIn ? 'Go to My Dashboard' : 'Apply Online Now'}
                <ChevronRight className="w-5 h-5 ml-1" />
              </GlassButton>
            </Link>
            <Link to={ROUTES.UNIVERSITIES} className="w-full sm:w-auto">
              <GlassButton variant="outline" size="lg" fullWidth>
                Explore Universities
              </GlassButton>
            </Link>
          </div>

          {/* Embedded Quick-Match Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 max-w-4xl mx-auto bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-brand-border shadow-lg grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 text-left"
          >
            <select
              value={heroCountry}
              onChange={(e) => setHeroCountry(e.target.value)}
              aria-label="Destination country"
              className="h-11 px-3 rounded-lg bg-brand-bgSubtle border border-brand-border font-satoshi text-xs font-semibold text-brand-text outline-none"
            >
              <option value="">Any Country</option>
              {DESTINATIONS.slice(0, 6).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={heroLevel}
              onChange={(e) => setHeroLevel(e.target.value)}
              aria-label="Degree level"
              className="h-11 px-3 rounded-lg bg-brand-bgSubtle border border-brand-border font-satoshi text-xs font-semibold text-brand-text outline-none"
            >
              <option value="">Any Degree</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
            </select>

            <select
              value={heroSubject}
              onChange={(e) => setHeroSubject(e.target.value)}
              aria-label="Subject"
              className="h-11 px-3 rounded-lg bg-brand-bgSubtle border border-brand-border font-satoshi text-xs font-semibold text-brand-text outline-none"
            >
              <option value="">Any Subject</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={heroMaxIelts}
              onChange={(e) => setHeroMaxIelts(e.target.value)}
              aria-label="Your IELTS score"
              className="h-11 px-3 rounded-lg bg-brand-bgSubtle border border-brand-border font-satoshi text-xs font-semibold text-brand-text outline-none"
            >
              <option value="">Any IELTS</option>
              <option value="5.5">IELTS ≤ 5.5</option>
              <option value="6.0">IELTS ≤ 6.0</option>
              <option value="6.5">IELTS ≤ 6.5</option>
            </select>

            <GlassButton type="submit" variant="primary" size="sm" fullWidth className="h-11">
              <Search className="w-4 h-4 mr-1.5" />
              Find Matches
            </GlassButton>
          </form>

        </div>
      </section>

      {/* 2. Key Metric Callouts */}
      <section className="max-w-6xl mx-auto px-4 -mt-14 relative z-20 w-full mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="text-center p-6 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-brand-primary mx-auto mb-3" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">100%</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1 font-medium">Digital Visa Guidance</div>
          </GlassCard>

          <GlassCard className="text-center p-6 shadow-lg">
            <Award className="w-8 h-8 text-brand-accent mx-auto mb-3" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">Up to 50%</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1 font-medium">Scholarships Available</div>
          </GlassCard>

          <GlassCard className="text-center p-6 shadow-lg">
            <Building2 className="w-8 h-8 text-brand-primary mx-auto mb-3" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">50+</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1 font-medium">Partner Universities</div>
          </GlassCard>

          <GlassCard className="text-center p-6 shadow-lg">
            <GraduationCap className="w-8 h-8 text-brand-success mx-auto mb-3" />
            <div className="font-jakarta font-extrabold text-2xl text-brand-text">10,000+</div>
            <div className="font-satoshi text-xs text-brand-muted mt-1 font-medium">Students Guided</div>
          </GlassCard>
        </div>
      </section>

      {/* 3. Featured Destinations Section */}
      <section className="max-w-6xl mx-auto px-4 mb-24 w-full">
        <div className="text-center mb-12">
          <h2 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary mb-3">
            Popular Study Abroad Destinations
          </h2>
          <p className="font-satoshi text-brand-muted text-base max-w-xl mx-auto">
            Choose your dream country and explore entry criteria tailored for Bangladeshi applicants.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { country: 'Malaysia', guideCode: 'Malaysia', highlight: 'Fast 3-Week Pass', cost: '৳5.4L – ৳15.6L / yr', badge: 'High Visa Success' },
            { country: 'Australia', guideCode: 'Australia', highlight: 'Subclass 500 Visa', cost: '৳36.5L – ৳41.0L / yr', badge: 'High Employability' },
            { country: 'China', guideCode: 'China', highlight: 'CSC Scholarships', cost: '৳4.8L – ৳7.8L / yr', badge: 'Top STEM Hubs' },
            { country: 'South Korea', guideCode: 'SouthKorea', highlight: 'D-2 Student Visa', cost: '৳8.2L – ৳11.4L / yr', badge: 'Tech & Research' },
            { country: 'Hungary', guideCode: 'Hungary', highlight: 'Stipendium Hungaricum', cost: '৳6.5L – ৳9.1L / yr', badge: 'EU Schengen' },
            { country: 'Lithuania', guideCode: 'Lithuania', highlight: 'Affordable EU Degrees', cost: '৳4.6L – ৳6.8L / yr', badge: 'EU Job Seeker' },
          ].map((dest) => (
            <GlassCard key={dest.country} hoverEffect className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2">
                    <Globe2 className="w-5 h-5 text-brand-accent" />
                    {dest.country}
                  </span>
                  <span className="px-2.5 py-1 rounded-pill bg-brand-success/30 text-brand-text font-jakarta font-semibold text-xs">
                    {dest.badge}
                  </span>
                </div>
                <div className="space-y-2 text-xs font-satoshi text-brand-muted mb-6">
                  <p>• Key Benefit: <strong className="text-brand-text">{dest.highlight}</strong></p>
                  <p>• Avg Tuition: <strong className="text-brand-text">{dest.cost}</strong></p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link to={ROUTES.GUIDELINES(dest.guideCode)} className="flex-1">
                  <GlassButton variant="outline" size="sm" fullWidth>
                    Visa Guide
                  </GlassButton>
                </Link>
                <Link to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(dest.country)}`} className="flex-1">
                  <GlassButton variant="primary" size="sm" fullWidth>
                    View Unis
                  </GlassButton>
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 4. Upcoming Expos & Events Section */}
      <section className="bg-brand-bgSubtle py-16 px-4 border-y border-brand-border mb-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-jakarta font-extrabold text-3xl text-brand-primary mb-2">
              Upcoming Education Expos & Seminars
            </h2>
            <p className="font-satoshi text-brand-muted text-sm">
              Meet university representatives virtually or at our Dhaka & Chattogram events
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-primary text-brand-surface font-jakarta font-bold flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs uppercase">AUG</span>
                  <span className="text-xl leading-none">15</span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-brand-accent/30 text-brand-text font-semibold text-xs mb-2">
                    Virtual Seminar
                  </span>
                  <h3 className="font-jakarta font-bold text-lg text-brand-text mb-1">
                    Study in Malaysia Education Expo 2026
                  </h3>
                  <p className="font-satoshi text-xs text-brand-muted mb-3">
                    Meet UniKL, UM & Heriot-Watt representatives online. On-spot evaluation.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-satoshi text-brand-muted">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> 4:00 PM BD Time</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Online (Zoom)</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-primary text-brand-surface font-jakarta font-bold flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs uppercase">SEP</span>
                  <span className="text-xl leading-none">02</span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-brand-success/30 text-brand-text font-semibold text-xs mb-2">
                    Dhaka Spot Assessment
                  </span>
                  <h3 className="font-jakarta font-bold text-lg text-brand-text mb-1">
                    UK & Australia Direct Application Day
                  </h3>
                  <p className="font-satoshi text-xs text-brand-muted mb-3">
                    Bring your HSC & IELTS transcripts for instant eligibility check.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-satoshi text-brand-muted">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> 11:00 AM BD Time</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Dhanmondi, Dhaka</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 5. Footer CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 mb-20 w-full">
        <GlassCard variant="solid-primary" className="p-10 sm:p-14 text-center space-y-6">
          <h2 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-white max-w-2xl mx-auto">
            Ready to Begin Your Higher Education Abroad?
          </h2>
          <p className="font-satoshi text-white/85 text-base max-w-xl mx-auto">
            Register your profile in 2 minutes. Our AI matching engine will calculate your compatibility with partner universities.
          </p>
          <div className="pt-4">
            <Link to={isLoggedIn ? ROUTES.UNIVERSITIES : ROUTES.REGISTER}>
              <GlassButton variant="secondary" size="lg">
                {isLoggedIn ? 'Explore Partner Universities' : 'Create Free Account Now'}
                <ChevronRight className="w-5 h-5 ml-1" />
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      </section>

    </div>
  );
}
