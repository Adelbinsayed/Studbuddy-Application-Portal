import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ChevronRight,
  Calendar,
  MapPin,
  Home as HomeIcon,
  Shield,
  Car,
  Building2,
  GraduationCap,
  Users,
  ShieldCheck,
  Scale,
  ArrowUpRight,
} from 'lucide-react';
import {
  Reveal,
  Stamp,
  Barcode,
  MatchRing,
  MonoTag,
  SectionHead,
  DepartureButton,
  DepartureLinkButton,
  Ticker,
} from '../../components/ui/DepartureAtoms';
import { useUniversities } from '../../shared/api/useUniversities';
import { ROUTES, getDashboardRoute } from '../../lib/routes';
import { tokenStorage } from '../../lib/tokenStorage';
import { DESTINATIONS, SUBJECTS, formatBDT, getCountryImage } from '../../shared/utils';
import { getCompareList, toggleCompareUni } from '../universities/ComparePage';

const DEST_MOSAIC = [
  { country: 'Australia', code: 'MEL · SYD', flag: '🇦🇺', guideCode: 'Australia', badge: 'GO8 LEADERS', cost: '৳27.5L – ৳41.0L', unis: 10, span: 'lg:col-span-2 lg:row-span-2' },
  { country: 'Malaysia', code: 'KUL', flag: '🇲🇾', guideCode: 'Malaysia', badge: 'HIGH VISA SUCCESS', cost: '৳5.4L – ৳15.6L', unis: 10, span: 'lg:col-span-2' },
  { country: 'Finland', code: 'HEL', flag: '🇫🇮', guideCode: 'Finland', badge: '15 UNIVERSITIES', cost: '৳10.4L – ৳19.5L', unis: 15, span: '' },
  { country: 'China', code: 'PEK · HGH', flag: '🇨🇳', guideCode: 'China', badge: 'CSC SCHOLARSHIP', cost: '৳4.3L – ৳10.5L', unis: 10, span: '' },
  { country: 'South Korea', code: 'ICN', flag: '🇰🇷', guideCode: 'SouthKorea', badge: 'TECH & RESEARCH', cost: '৳7.4L – ৳11.4L', unis: 10, span: '' },
  { country: 'Hungary', code: 'BUD', flag: '🇭🇺', guideCode: 'Hungary', badge: 'EU SCHENGEN', cost: '৳5.4L – ৳16.5L', unis: 10, span: '' },
  { country: 'Lithuania', code: 'VNO · KUN', flag: '🇱🇹', guideCode: 'Lithuania', badge: 'EU JOB SEEKER', cost: '৳4.1L – ৳13.5L', unis: 10, span: 'lg:col-span-2' },
];

const BOARD_ROWS = [
  { code: 'MEL', flag: '🇦🇺', country: 'Australia', intake: 'JUL / FEB' },
  { code: 'KUL', flag: '🇲🇾', country: 'Malaysia', intake: 'MAR / OCT' },
  { code: 'HEL', flag: '🇫🇮', country: 'Finland', intake: 'SEP / JAN' },
  { code: 'PEK', flag: '🇨🇳', country: 'China', intake: 'SEP 2026' },
  { code: 'ICN', flag: '🇰🇷', country: 'South Korea', intake: 'MAR / SEP' },
  { code: 'BUD', flag: '🇭🇺', country: 'Hungary', intake: 'FEB / SEP' },
  { code: 'VNO', flag: '🇱🇹', country: 'Lithuania', intake: 'SEP 2026' },
];

const STATUSES = ['BOARDING', 'ON TIME', 'LAST CALL', 'CHECK-IN'];

function DepartureBoard() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [dhakaTime, setDhakaTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setDhakaTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
      );
    };
    updateClock();
    const clockTimer = setInterval(updateClock, 1000);
    const boardTimer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % BOARD_ROWS.length);
      setStatusIdx((s) => (s + 1) % STATUSES.length);
    }, 2300);
    return () => {
      clearInterval(clockTimer);
      clearInterval(boardTimer);
    };
  }, []);

  return (
    <div className="bg-board border border-paper/15 rounded-[14px] overflow-hidden shadow-2xl">
      <div className="px-4 py-3 border-b border-boardline flex items-center justify-between bg-ink/60">
        <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.2em] uppercase text-amber">
          <span className="w-2 h-2 rounded-full bg-amber blink" />
          DEPARTURES · INTAKES
        </div>
        <div className="font-mono text-[10.5px] text-paper/65">DAC {dhakaTime} BST</div>
      </div>

      <div className="divide-y divide-boardline/70">
        {BOARD_ROWS.map((row, idx) => {
          const isActive = idx === activeIdx;
          const status = isActive ? STATUSES[statusIdx] : STATUSES[(idx + 1) % STATUSES.length];
          return (
            <div
              key={row.code}
              className={`px-4 py-2.5 grid grid-cols-[54px_1fr_84px_92px] items-center gap-2 font-mono text-[11.5px] transition-colors ${
                isActive ? 'row-active text-paper' : 'text-paper/75'
              }`}
            >
              <span className="font-bold text-amber">{row.code}</span>
              <span className="truncate font-body font-semibold text-[12.5px]">
                {row.flag} {row.country}
              </span>
              <span className="text-[10.5px] text-paper/55">{row.intake}</span>
              <span
                key={isActive ? `${idx}-${statusIdx}` : idx}
                className={`text-right text-[10px] font-bold tracking-[0.12em] ${
                  isActive ? 'flap-in text-amber' : 'text-emerald-400'
                }`}
              >
                {status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function computeDemoScore(uni, gpa, ielts) {
  const c = uni.courses?.[0];
  const minGpa = c?.requirements?.minGpa || 2.8;
  const minIelts = c?.requirements?.minEnglishScore || 6.0;
  const normGpa = gpa > 4.0 ? (gpa / 5.0) * 4.0 : gpa;
  let score = 55;
  score += normGpa >= minGpa ? 20 : -Math.round((minGpa - normGpa) * 18);
  score += ielts >= minIelts ? 18 : -Math.round((minIelts - ielts) * 15);
  if (uni.scholarships?.length > 0) score += 5;
  return Math.max(15, Math.min(98, Math.round(score)));
}

export default function HomePage() {
  const navigate = useNavigate();
  const user = tokenStorage.getUser();
  const isLoggedIn = Boolean(user && tokenStorage.getAccessToken());

  // TicketSearch state
  const [heroCountry, setHeroCountry] = useState('');
  const [heroLevel, setHeroLevel] = useState('');
  const [heroSubject, setHeroSubject] = useState('');
  const [heroMaxIelts, setHeroMaxIelts] = useState('');

  // Interactive MatchChecker state
  const [checkGpa, setCheckGpa] = useState(4.5);
  const [checkIelts, setCheckIelts] = useState(6.5);
  const [checkLevel, setCheckLevel] = useState('Bachelor');
  const [compareItems, setCompareItems] = useState(getCompareList);

  const { data: unisResponse } = useUniversities({ limit: 8 });
  const liveUniversities = unisResponse?.data || [];

  const matchedTop3 = useMemo(() => {
    return liveUniversities
      .map((u) => ({ uni: u, score: computeDemoScore(u, checkGpa, checkIelts) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [liveUniversities, checkGpa, checkIelts]);

  const handleTicketSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroCountry) params.set('country', heroCountry);
    if (heroLevel) params.set('level', heroLevel);
    if (heroSubject) params.set('subject', heroSubject);
    if (heroMaxIelts) params.set('maxIelts', heroMaxIelts);
    navigate(`${ROUTES.UNIVERSITIES}?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink">
      {/* 1. HERO — The Departure Hall */}
      <section className="relative bg-ink text-paper meridians noise overflow-hidden pt-12 pb-20 md:pt-16 md:pb-24 px-5 border-b border-paper/10">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Left Copy + Boarding-Pass TicketSearch */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-paper/10 border border-paper/20 font-mono text-[10.5px] tracking-[0.2em] uppercase text-amber">
              <span className="w-1.5 h-1.5 rounded-full bg-amber blink" />
              75+ Partner Universities · 2026–27 Intakes
            </div>

            <h1 className="font-display font-semibold text-[clamp(2.5rem,5.5vw,4.35rem)] leading-[1.03] tracking-tight text-paper">
              Your global degree starts with{' '}
              <span className="italic text-amber relative inline-block">
                real eligibility.
                <svg className="w-full h-2.5 -mt-1 text-amber" viewBox="0 0 220 10" fill="none" aria-hidden="true">
                  <path d="M2 7 C60 2, 160 2, 218 6" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" className="dash-flow" />
                </svg>
              </span>
            </h1>

            <p className="text-[15.5px] sm:text-[16.5px] text-paper/75 max-w-2xl leading-relaxed">
              Board from Dhaka to 75+ verified universities across Australia, Malaysia, Finland, China, South Korea, Hungary, and Lithuania — with BDT cost transparency and AI matching.
            </p>

            {/* Boarding-Pass TicketSearch */}
            <form
              onSubmit={handleTicketSearch}
              className="relative bg-paper text-ink border-2 border-ink rounded-[14px] shadow-hard-amber p-4 sm:p-5"
            >
              <Stamp tone="red" rotate={5} className="hidden sm:inline-flex absolute -top-3.5 right-4 bg-paper">
                NO AGENT FEE
              </Stamp>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <label className="block font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint mb-1">
                    Destination
                  </label>
                  <select
                    value={heroCountry}
                    onChange={(e) => setHeroCountry(e.target.value)}
                    aria-label="Destination country"
                    className="w-full h-11 px-3 rounded-[8px] bg-paper-warm border border-ink/20 font-body text-xs font-semibold text-ink outline-none focus:border-ink"
                  >
                    <option value="">All 7 Countries</option>
                    {DESTINATIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint mb-1">
                    Degree
                  </label>
                  <select
                    value={heroLevel}
                    onChange={(e) => setHeroLevel(e.target.value)}
                    aria-label="Degree level"
                    className="w-full h-11 px-3 rounded-[8px] bg-paper-warm border border-ink/20 font-body text-xs font-semibold text-ink outline-none focus:border-ink"
                  >
                    <option value="">Any Level</option>
                    <option value="Bachelor">Bachelor</option>
                    <option value="Master">Master</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint mb-1">
                    Subject
                  </label>
                  <select
                    value={heroSubject}
                    onChange={(e) => setHeroSubject(e.target.value)}
                    aria-label="Subject"
                    className="w-full h-11 px-3 rounded-[8px] bg-paper-warm border border-ink/20 font-body text-xs font-semibold text-ink outline-none focus:border-ink"
                  >
                    <option value="">Any Major</option>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint mb-1">
                    IELTS Score
                  </label>
                  <select
                    value={heroMaxIelts}
                    onChange={(e) => setHeroMaxIelts(e.target.value)}
                    aria-label="Max IELTS"
                    className="w-full h-11 px-3 rounded-[8px] bg-paper-warm border border-ink/20 font-body text-xs font-semibold text-ink outline-none focus:border-ink"
                  >
                    <option value="">Any Score</option>
                    <option value="5.5">IELTS ≤ 5.5</option>
                    <option value="6.0">IELTS ≤ 6.0</option>
                    <option value="6.5">IELTS ≤ 6.5</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <DepartureButton type="submit" variant="primary" size="md" className="w-full h-11">
                    <Search className="w-4 h-4" />
                    Find
                  </DepartureButton>
                </div>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <DepartureLinkButton
                to={isLoggedIn ? getDashboardRoute(user.role) : ROUTES.REGISTER}
                variant="paper"
                size="sm"
              >
                {isLoggedIn ? 'Open My Dashboard' : 'Create Free Account'}
                <ChevronRight className="w-4 h-4" />
              </DepartureLinkButton>
              <span className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-paper/55">
                150+ courses · Direct & Admin-verified routes
              </span>
            </div>
          </div>

          {/* Right DepartureBoard + Floating AI Ticket */}
          <div className="lg:col-span-5 relative">
            <DepartureBoard />
            <div
              style={{ '--fl-rot': '-2deg' }}
              className="hidden sm:flex floaty mt-4 ml-auto max-w-[320px] bg-paper text-ink border-2 border-ink rounded-[12px] p-3.5 shadow-hard items-center justify-between gap-3"
            >
              <div>
                <MonoTag className="text-brand block">AI Match Preview</MonoTag>
                <div className="font-display font-semibold text-base text-ink">Aalto University</div>
                <div className="font-mono text-[10px] text-ink-soft">Helsinki, Finland · IELTS 6.0</div>
              </div>
              <Stamp tone="green" rotate={4}>94% MATCH</Stamp>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AMBER MARQUEE TICKER */}
      <Ticker />

      {/* 3. DESTINATIONS MOSAIC (Asymmetric 4-col grid) */}
      <section className="max-w-[1240px] mx-auto px-5 py-20 w-full">
        <SectionHead
          kicker="7 Destinations"
          title={
            <>
              Where your degree <span className="italic text-brand">takes off.</span>
            </>
          }
          copy="Explore tuition ranges in BDT, visa processing timelines, and post-study work pathways."
          right={
            <DepartureLinkButton to={ROUTES.UNIVERSITIES} variant="ghost" size="sm">
              View All 75 Universities →
            </DepartureLinkButton>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[230px] gap-4">
          {DEST_MOSAIC.map((dest, idx) => (
            <Reveal key={dest.country} delay={idx * 60} className={dest.span}>
              <article className="relative h-full rounded-[14px] overflow-hidden border border-ink group shadow-ticket">
                <img
                  src={getCountryImage(dest.country)}
                  alt={`${dest.country} university campus`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />

                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-[6px] bg-ink/85 text-amber font-mono text-[10px] tracking-[0.16em] font-bold border border-paper/15">
                    {dest.code}
                  </span>
                </div>

                <Stamp tone="amber" rotate={4} className="absolute top-3.5 right-3.5 bg-paper/95">
                  {dest.badge}
                </Stamp>

                <div className="absolute bottom-4 left-4 right-4 text-paper">
                  <div className="font-display font-semibold text-2xl flex items-center gap-2">
                    <span>{dest.flag}</span>
                    <span>{dest.country}</span>
                  </div>
                  <div className="font-mono text-[11px] text-paper/80 mt-0.5">{dest.cost} / yr</div>
                  <div className="flex items-center gap-4 mt-2.5 font-mono text-[10px] tracking-[0.16em] uppercase">
                    <Link to={ROUTES.GUIDELINES(dest.guideCode)} className="text-amber hover:underline inline-flex items-center gap-1">
                      Visa Guide <ArrowUpRight className="w-3 h-3" />
                    </Link>
                    <Link to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(dest.country)}`} className="text-paper hover:text-amber transition-colors">
                      {dest.unis} Universities →
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4. ELIGIBILITY CHECK-IN COUNTER (Navy Band) */}
      <section className="bg-navy text-paper dotmap py-20 px-5 border-y border-ink">
        <div className="max-w-[1240px] mx-auto">
          <SectionHead
            dark
            kicker="Eligibility Check-In Counter"
            title={
              <>
                Test your GPA & IELTS <span className="italic text-amber">in real time.</span>
              </>
            }
            copy="Slide your academic GPA and IELTS band to preview live compatibility scores across our partner catalog."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 bg-board border border-paper/15 rounded-[14px] p-6 space-y-6">
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-paper/70 uppercase">Academic GPA / CGPA</span>
                  <span className="text-amber font-bold">{checkGpa.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="5.0"
                  step="0.1"
                  value={checkGpa}
                  onChange={(e) => setCheckGpa(Number(e.target.value))}
                  style={{ '--fill': `${((checkGpa - 2) / 3) * 100}%` }}
                  className="w-full lever"
                  aria-label="Academic GPA slider"
                />
                <div className="flex justify-between font-mono text-[10px] text-paper/45 mt-1">
                  <span>2.0</span>
                  <span>3.5 (CGPA)</span>
                  <span>5.0 (HSC)</span>
                </div>
              </div>

              <div>
                <span className="block font-mono text-xs text-paper/70 uppercase mb-2">IELTS Band</span>
                <div className="flex flex-wrap gap-2">
                  {[5.5, 6.0, 6.5, 7.0, 7.5].map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setCheckIelts(band)}
                      className={`px-3.5 py-2 rounded-[8px] font-mono text-xs font-bold border transition-colors ${
                        checkIelts === band
                          ? 'bg-amber text-ink border-amber'
                          : 'bg-paper/5 text-paper/80 border-paper/20 hover:border-amber'
                      }`}
                    >
                      {band.toFixed(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-mono text-xs text-paper/70 uppercase mb-2">Degree Level</span>
                <div className="grid grid-cols-2 gap-2">
                  {['Bachelor', 'Master'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCheckLevel(lvl)}
                      className={`py-2.5 rounded-[8px] font-body text-xs font-bold border transition-colors ${
                        checkLevel === lvl
                          ? 'bg-paper text-ink border-paper'
                          : 'bg-paper/5 text-paper/75 border-paper/20'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Top-3 Results */}
            <div className="lg:col-span-7 space-y-4">
              {matchedTop3.map(({ uni, score }) => (
                <div
                  key={uni._id}
                  className="bg-paper text-ink border border-ink rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-ticket"
                >
                  <div className="flex items-center gap-4">
                    <MatchRing score={score} size={68} />
                    <div>
                      <div className="font-mono text-[10px] text-brand uppercase font-bold">
                        {uni.country} · {uni.city}
                      </div>
                      <Link to={ROUTES.UNIVERSITY_DETAIL(uni._id)} className="font-display font-semibold text-lg text-ink hover:text-brand">
                        {uni.name}
                      </Link>
                      <div className="font-mono text-xs text-ink-soft mt-0.5">
                        Tuition: {formatBDT(uni.courses?.[0]?.tuitionPerYear || 0)}/yr · IELTS {uni.courses?.[0]?.requirements?.minEnglishScore ?? 6.0}
                      </div>
                    </div>
                  </div>
                  <Link to={ROUTES.UNIVERSITY_DETAIL(uni._id)} className="shrink-0">
                    <DepartureButton variant="ink" size="sm">View & Apply →</DepartureButton>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW STUDYBUDDY WORKS — 3 Gates */}
      <section className="max-w-[1240px] mx-auto px-5 py-20 w-full">
        <SectionHead
          kicker="Boarding Sequence"
          title="Three gates from Dhaka to enrollment."
          copy="One structured pipeline connecting students, partner agencies, and university admissions."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { gate: 'GATE A', title: 'Check Real Eligibility', desc: 'Test your HSC/Bachelor GPA and IELTS score against 150+ courses and compare net costs in BDT.' },
            { gate: 'GATE B', title: 'Apply Direct or Via Admin', desc: 'Upload transcripts once and submit directly to partner universities or through Admin quality verification.' },
            { gate: 'GATE C', title: 'Track Offers & Visa', desc: 'Receive offer letters, message admissions staff in-app, and follow country-specific visa checklists.' },
          ].map((g, idx) => (
            <Reveal key={g.gate} delay={idx * 90}>
              <div className="bg-paper-warm border border-ink/25 rounded-[14px] p-6 h-full space-y-3 shadow-ticket">
                <span className="inline-block px-2.5 py-1 rounded-[6px] bg-ink text-amber font-mono text-[10px] font-bold tracking-[0.18em]">
                  {g.gate}
                </span>
                <h3 className="font-display font-semibold text-xl text-ink">{g.title}</h3>
                <p className="text-[13.5px] text-ink-soft leading-relaxed">{g.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. SPOTLIGHT TABLE — On the Radar This Week */}
      {liveUniversities.length > 0 && (
        <section className="bg-paper-deep border-y border-ink/15 py-16 px-5">
          <div className="max-w-[1240px] mx-auto">
            <SectionHead
              kicker="On the Radar This Week"
              title="Verified partner universities."
              right={
                <DepartureLinkButton to={ROUTES.COMPARE} variant="primary" size="sm">
                  <Scale className="w-3.5 h-3.5" />
                  Compare ({compareItems.length}/4)
                </DepartureLinkButton>
              }
            />

            <div className="bg-paper border border-ink rounded-[14px] overflow-hidden shadow-ticket">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-ink text-paper font-mono text-[10px] tracking-[0.18em] uppercase">
                    <tr>
                      <th className="p-4">University</th>
                      <th className="p-4">Destination</th>
                      <th className="p-4">Tuition / yr</th>
                      <th className="p-4">App Fee</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dashed divide-ink/20">
                    {liveUniversities.slice(0, 5).map((u) => {
                      const inCompare = compareItems.some((c) => c._id === u._id);
                      return (
                        <tr key={u._id} className="hover:bg-paper-warm transition-colors">
                          <td className="p-4 font-display font-semibold text-base text-ink">
                            <Link to={ROUTES.UNIVERSITY_DETAIL(u._id)} className="hover:text-brand">{u.name}</Link>
                          </td>
                          <td className="p-4 font-mono text-xs text-ink-soft">{u.city}, {u.country}</td>
                          <td className="p-4 font-mono font-bold text-ink">{formatBDT(u.courses?.[0]?.tuitionPerYear || 0)}</td>
                          <td className="p-4 font-mono text-xs">
                            {u.applicationFeeBDT === 0 ? <Stamp tone="green" rotate={-2}>FREE</Stamp> : formatBDT(u.applicationFeeBDT)}
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setCompareItems(toggleCompareUni(u))}
                                className={`px-3 py-1.5 rounded-[6px] font-mono text-[10px] font-bold border ${
                                  inCompare ? 'bg-amber text-ink border-ink' : 'bg-paper text-ink-soft border-ink/25'
                                }`}
                              >
                                {inCompare ? 'Added ✓' : '+ Compare'}
                              </button>
                              <Link to={ROUTES.UNIVERSITY_DETAIL(u._id)} className="font-mono text-xs font-bold text-brand hover:underline">
                                Open →
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. EXPOS & SEMINARS — EventPass Boarding Passes */}
      <section className="max-w-[1240px] mx-auto px-5 py-20 w-full">
        <SectionHead
          kicker="Events & Spot Days"
          title="Upcoming education expos."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              month: 'AUG',
              day: '15',
              tag: 'VIRTUAL SEMINAR',
              title: 'Study in Malaysia & Finland Expo 2026',
              desc: 'Meet Aalto, UM & Monash Malaysia representatives online. On-spot eligibility review.',
              time: '4:00 PM BD Time',
              venue: 'Online (Zoom)',
            },
            {
              month: 'SEP',
              day: '02',
              tag: 'DHAKA SPOT ASSESSMENT',
              title: 'Australia & South Korea Direct Application Day',
              desc: 'Bring your HSC & IELTS transcripts for instant scholarship and visa assessment.',
              time: '11:00 AM BD Time',
              venue: 'Dhanmondi, Dhaka',
            },
          ].map((ev) => (
            <div
              key={ev.title}
              className="bg-paper border-2 border-ink rounded-[14px] shadow-hard hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all flex overflow-hidden"
            >
              <div className="w-24 sm:w-28 bg-ink text-paper p-4 flex flex-col items-center justify-between shrink-0">
                <div className="text-center">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-amber">{ev.month}</div>
                  <div className="font-display font-semibold text-3xl leading-none mt-1">{ev.day}</div>
                </div>
                <Barcode className="w-full h-5 text-paper/40" bars={18} />
              </div>

              <div className="relative perf-y p-5 flex-1">
                <span className="notch -top-2.5" />
                <span className="notch -bottom-2.5" />
                <MonoTag className="text-brand">{ev.tag}</MonoTag>
                <h3 className="font-display font-semibold text-lg text-ink mt-1">{ev.title}</h3>
                <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">{ev.desc}</p>
                <div className="flex flex-wrap gap-4 mt-3 font-mono text-[10.5px] text-ink-faint">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {ev.time}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ev.venue}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. SERVICES TEASER */}
      <section className="bg-paper-warm border-y border-ink/15 py-16 px-5">
        <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <MonoTag className="text-brand">Arrival Support · 360 Services</MonoTag>
            <h2 className="font-display font-semibold text-3xl text-ink">
              Everything around the offer letter.
            </h2>
            <p className="text-sm text-ink-soft leading-relaxed">
              Verified student hostels, OSHC medical cover, and airport pickup — zero hidden agency markup.
            </p>
            <DepartureLinkButton to="/services" variant="ink" size="sm">
              Explore Marketplace →
            </DepartureLinkButton>
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: HomeIcon, title: 'Hostels', price: 'From ৳18,000/mo' },
              { icon: Building2, title: 'Housing', price: 'From ৳22,000/mo' },
              { icon: Shield, title: 'Health Cover', price: 'From ৳45,000' },
              { icon: Car, title: 'Airport Pickup', price: 'Verified Partners' },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.title}
                  to="/services"
                  className="bg-paper border border-ink/20 rounded-[12px] p-4 hover:border-ink transition-colors space-y-2"
                >
                  <Icon className="w-5 h-5 text-brand" />
                  <div className="font-display font-semibold text-base text-ink">{srv.title}</div>
                  <div className="font-mono text-[10px] text-ink-faint">{srv.price}</div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. PORTALS BAND — One Gateway, Four Counters */}
      <section className="bg-ink text-paper py-20 px-5">
        <div className="max-w-[1240px] mx-auto">
          <SectionHead
            dark
            kicker="One Gateway · Four Counters"
            title="Built for every role in the pipeline."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { desk: 'DESK STU', title: 'Student Portal', icon: GraduationCap, desc: 'Check AI match scores, apply online, and track offers & visas.' },
              { desk: 'DESK AGT', title: 'Agent Partner', icon: Users, desc: 'Manage student leads, submit applications, and claim BDT commissions.' },
              { desk: 'DESK UNI', title: 'University Inbox', icon: Building2, desc: 'Review routed applicants, check eligibility, and issue offer letters.' },
              { desk: 'DESK ADM', title: 'Super Admin', icon: ShieldCheck, desc: 'Control routing switches, verify VIA_ADMIN files, and audit payouts.' },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.desk}
                  to={isLoggedIn ? getDashboardRoute(user.role) : ROUTES.LOGIN}
                  className="p-6 rounded-[12px] bg-board border border-boardline hover:border-amber transition-colors group space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-amber tracking-[0.18em]">{p.desk}</span>
                    <Icon className="w-5 h-5 text-paper/70 group-hover:text-amber transition-colors" />
                  </div>
                  <h3 className="font-display font-semibold text-xl text-paper">{p.title}</h3>
                  <p className="text-xs text-paper/65 leading-relaxed">{p.desc}</p>
                  <div className="font-mono text-[10px] text-amber pt-1 opacity-80 group-hover:opacity-100">
                    {isLoggedIn ? 'Open Counter →' : 'Sign In →'}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA */}
      <section className="relative py-24 px-5 overflow-hidden bg-ink text-paper">
        <img
          src="/images/hero-students.jpg"
          alt="Students preparing for international departure"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/85" />
        <div className="max-w-3xl mx-auto text-center relative z-10 space-y-6">
          <MonoTag className="text-amber">Final Boarding Call · 2026–27</MonoTag>
          <h2 className="font-display font-semibold text-3xl sm:text-5xl text-paper leading-tight">
            Ready to begin your higher education abroad?
          </h2>
          <p className="text-sm sm:text-base text-paper/75 max-w-xl mx-auto">
            Create your free profile in 2 minutes or explore 75+ partner universities across 7 countries.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <DepartureLinkButton
              to={isLoggedIn ? ROUTES.UNIVERSITIES : ROUTES.REGISTER}
              variant="primary"
              size="lg"
            >
              {isLoggedIn ? 'Explore 75 Universities' : 'Create Free Account'}
              <ChevronRight className="w-5 h-5" />
            </DepartureLinkButton>
            <a href="tel:+8801805758888" className="font-mono text-xs text-paper/80 hover:text-amber transition-colors">
              Talk to a counsellor: +880 1805-758888
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
