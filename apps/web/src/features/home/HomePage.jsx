import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  GraduationCap,
  Award,
  Building2,
  ChevronRight,
  Globe2,
  Calendar,
  MapPin,
  Sparkles,
  Search,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { ROUTES, getDashboardRoute } from '../../lib/routes';
import { tokenStorage } from '../../lib/tokenStorage';
import { DESTINATIONS, SUBJECTS, getCountryImage } from '../../shared/utils';

const FEATURED_DESTINATIONS = [
  { country: 'Malaysia', guideCode: 'Malaysia', highlight: 'Fast 3-Week Pass', cost: '৳5.4L – ৳15.6L / yr', badge: 'High Visa Success' },
  { country: 'Australia', guideCode: 'Australia', highlight: 'Subclass 500 & PSW', cost: '৳27.5L – ৳41.0L / yr', badge: 'Go8 Leaders' },
  { country: 'Finland', guideCode: 'Finland', highlight: 'Nordic Tech & EU Stay', cost: '৳10.4L – ৳19.5L / yr', badge: '15 Universities' },
  { country: 'China', guideCode: 'China', highlight: 'CSC Scholarships', cost: '৳4.3L – ৳10.5L / yr', badge: 'Top STEM Hubs' },
  { country: 'South Korea', guideCode: 'SouthKorea', highlight: 'D-2 Student Visa', cost: '৳7.4L – ৳11.4L / yr', badge: 'Tech & Research' },
  { country: 'Hungary', guideCode: 'Hungary', highlight: 'Stipendium Hungaricum', cost: '৳5.4L – ৳16.5L / yr', badge: 'EU Schengen' },
  { country: 'Lithuania', guideCode: 'Lithuania', highlight: 'Affordable EU Degrees', cost: '৳4.1L – ৳13.5L / yr', badge: 'EU Job Seeker' },
];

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
      {/* 1. Split Hero Section */}
      <section className="relative pt-10 pb-20 md:pt-16 md:pb-28 px-4 overflow-hidden bg-gradient-to-br from-[#081E25] via-[#172359] to-[#2D2D92] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Left Copy & Quick-Match Bar */}
          <div className="lg:col-span-7 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-pill bg-white/10 border border-white/20 text-brand-accent font-jakarta font-semibold text-xs tracking-wide uppercase">
              <Sparkles className="w-4 h-4" />
              75+ Partner Universities • 2026–2027 Intakes Open
            </div>

            <h1 className="font-jakarta font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.08] tracking-tight">
              Your Global Degree Starts With Real Eligibility.
            </h1>

            <p className="font-satoshi text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
              Compare 75+ universities across Australia, Malaysia, Finland, China, South Korea, Hungary, and Lithuania. Check your AI match score, calculate net costs in BDT, and apply 100% online.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={isLoggedIn ? getDashboardRoute(user.role) : ROUTES.REGISTER}>
                <GlassButton variant="secondary" size="lg">
                  {isLoggedIn ? 'Go to My Dashboard' : 'Start Free Application'}
                  <ChevronRight className="w-5 h-5 ml-1" />
                </GlassButton>
              </Link>
              <Link to={ROUTES.UNIVERSITIES}>
                <GlassButton variant="outline" size="lg" className="!text-white !border-white/30 hover:!bg-white/10">
                  Browse 75 Universities
                </GlassButton>
              </Link>
            </div>
          </div>

          {/* Right Hero Photography + Floating Match Card */}
          <div className="lg:col-span-5 relative animate-in fade-in zoom-in-95 duration-500">
            <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl">
              <img
                src="/images/hero-students.jpg"
                alt="Bangladeshi students on an international university campus"
                className="w-full h-[320px] sm:h-[380px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081E25]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-xl p-3.5 text-brand-text shadow-lg flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-jakarta font-bold text-brand-primary uppercase">AI Compatibility Preview</div>
                  <div className="font-jakarta font-bold text-sm">Aalto University • Finland</div>
                  <div className="text-xs font-satoshi text-brand-muted">IELTS 6.0 • Merit Scholarship Eligible</div>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-jakarta font-extrabold text-sm shrink-0">
                  94% Match
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded Quick-Match Search Bar */}
        <form
          onSubmit={handleHeroSearch}
          className="mt-12 max-w-6xl mx-auto bg-white p-3.5 rounded-2xl border border-white/20 shadow-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-left relative z-10"
        >
          <select
            value={heroCountry}
            onChange={(e) => setHeroCountry(e.target.value)}
            aria-label="Destination country"
            className="h-11 px-3 rounded-lg bg-brand-bgSubtle border border-brand-border font-satoshi text-xs font-semibold text-brand-text outline-none"
          >
            <option value="">Any Country (75 Unis)</option>
            {DESTINATIONS.map((c) => (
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

          <GlassButton type="submit" variant="secondary" size="sm" fullWidth className="h-11 font-bold">
            <Search className="w-4 h-4 mr-1.5" />
            Find Matches
          </GlassButton>
        </form>
      </section>

      {/* 2. Key Metric Callouts */}
      <section className="max-w-6xl mx-auto px-4 -mt-8 relative z-20 w-full mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Building2, value: '75+', label: 'Partner Universities', color: 'text-brand-primary' },
            { icon: Award, value: 'Up to 50%', label: 'Merit Scholarships', color: 'text-brand-accent' },
            { icon: ShieldCheck, value: '100%', label: 'Transparent Gateway', color: 'text-emerald-600' },
            { icon: GraduationCap, value: '150+', label: 'Verified Programs', color: 'text-brand-primary' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={stat.label} className="text-center p-5 shadow-lg bg-white">
                <Icon className={`w-7 h-7 ${stat.color} mx-auto mb-2`} />
                <div className="font-jakarta font-extrabold text-2xl text-brand-text">{stat.value}</div>
                <div className="font-satoshi text-xs text-brand-muted mt-0.5 font-medium">{stat.label}</div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 3. Photo-Rich Featured Destinations Section */}
      <section className="max-w-6xl mx-auto px-4 mb-24 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary mb-2">
              Explore Top Study Destinations
            </h2>
            <p className="font-satoshi text-brand-muted text-base max-w-xl">
              Compare tuition, visa rules, and post-study work pathways tailored for Bangladeshi students.
            </p>
          </div>
          <Link to={ROUTES.UNIVERSITIES} className="inline-flex items-center gap-1.5 font-jakarta font-bold text-sm text-brand-primary hover:underline">
            View All 75 Universities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_DESTINATIONS.map((dest) => (
            <div key={dest.country}>
              <GlassCard hoverEffect className="p-0 overflow-hidden flex flex-col justify-between h-full bg-white">
                <div>
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={getCountryImage(dest.country)}
                      alt={`${dest.country} university campus`}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081E25]/70 via-transparent to-transparent" />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-pill bg-brand-accent text-brand-text font-jakarta font-bold text-[11px] shadow">
                      {dest.badge}
                    </span>
                    <div className="absolute bottom-3 left-4 text-white font-jakarta font-extrabold text-xl flex items-center gap-1.5">
                      <Globe2 className="w-4 h-4 text-brand-accent" />
                      {dest.country}
                    </div>
                  </div>
                  <div className="p-5 space-y-1.5 text-xs font-satoshi text-brand-muted">
                    <p>• Key Benefit: <strong className="text-brand-text">{dest.highlight}</strong></p>
                    <p>• Est. Tuition: <strong className="text-brand-primary">{dest.cost}</strong></p>
                  </div>
                </div>

                <div className="px-5 pb-5 flex gap-2">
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
            </div>
          ))}
        </div>
      </section>

      {/* 4. Dark Navy Contrast Band — How StudyBuddy Works */}
      <section className="bg-[#081E25] text-white py-16 px-4 mb-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-jakarta font-extrabold text-3xl text-white mb-2">
              How StudyBuddy Works
            </h2>
            <p className="font-satoshi text-white/70 text-sm max-w-xl mx-auto">
              One transparent gateway connecting students, partner consultancies, and university admissions teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Check Real Eligibility', desc: 'Test your HSC/Bachelor GPA and IELTS score against 150+ courses and compare net costs in BDT.' },
              { step: '2', title: 'Apply Direct or Via Admin', desc: 'Upload transcripts once and submit directly to partner universities or through Admin quality verification.' },
              { step: '3', title: 'Track Offers & Visa', desc: 'Receive offer letters, message admissions staff in-app, and follow country-specific visa checklists.' },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-accent text-brand-text font-jakarta font-extrabold flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="font-jakarta font-bold text-lg text-white">{item.title}</h3>
                <p className="font-satoshi text-xs text-white/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Upcoming Expos & Events Section */}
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
            <GlassCard className="p-6 bg-white">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-primary text-white font-jakarta font-bold flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs uppercase">AUG</span>
                  <span className="text-xl leading-none">15</span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-brand-accent/30 text-brand-text font-semibold text-xs mb-2">
                    Virtual Seminar
                  </span>
                  <h3 className="font-jakarta font-bold text-lg text-brand-text mb-1">
                    Study in Malaysia & Finland Expo 2026
                  </h3>
                  <p className="font-satoshi text-xs text-brand-muted mb-3">
                    Meet Aalto, UM & Monash Malaysia representatives online. On-spot eligibility review.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-satoshi text-brand-muted">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> 4:00 PM BD Time</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Online (Zoom)</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6 bg-white">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-brand-primary text-white font-jakarta font-bold flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs uppercase">SEP</span>
                  <span className="text-xl leading-none">02</span>
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-brand-success/30 text-brand-text font-semibold text-xs mb-2">
                    Dhaka Spot Assessment
                  </span>
                  <h3 className="font-jakarta font-bold text-lg text-brand-text mb-1">
                    Australia & South Korea Direct Application Day
                  </h3>
                  <p className="font-satoshi text-xs text-brand-muted mb-3">
                    Bring your HSC & IELTS transcripts for instant scholarship and visa assessment.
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

      {/* 6. Footer CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 mb-20 w-full">
        <GlassCard variant="solid-primary" className="p-10 sm:p-14 text-center space-y-6">
          <h2 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-white max-w-2xl mx-auto">
            Ready to Begin Your Higher Education Abroad?
          </h2>
          <p className="font-satoshi text-white/85 text-base max-w-xl mx-auto">
            Register your profile in 2 minutes. Our AI matching engine will calculate your compatibility with 75+ partner universities.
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
