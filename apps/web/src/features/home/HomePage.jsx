import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Barcode,
  DepartureLinkButton,
  MatchRing,
  MonoTag,
  Reveal,
  SectionHead,
  Stamp,
  Ticker,
} from '../../components/ui/DepartureAtoms';
import { useUniversities } from '../../shared/api/useUniversities';
import { ROUTES } from '../../lib/routes';
import { ARENA_CTA_IMG, SUBJECTS, getCountryImage } from '../../shared/utils';
import { getCompareList, toggleCompareUni } from '../universities/ComparePage';

/* ═══════════ ARENA-EXACT DATA FOR PUBLIC SHOWCASE ═══════════ */

const DEST_ITEMS = [
  {
    country: 'Malaysia',
    code: 'Malaysia',
    flag: '🇲🇾',
    airport: 'KUL',
    highlight: 'Fast 3-Week Pass',
    cost: '৳5.4L – ৳15.6L / yr',
    badge: 'High Visa Success',
    unis: 12,
    intake: 'FEB · SEP',
  },
  {
    country: 'Australia',
    code: 'Australia',
    flag: '🇦🇺',
    airport: 'SYD',
    highlight: 'Subclass 500 & PSW',
    cost: '৳27.5L – ৳41.0L / yr',
    badge: 'Go8 Leaders',
    unis: 14,
    intake: 'FEB · JUL',
  },
  {
    country: 'Finland',
    code: 'Finland',
    flag: '🇫🇮',
    airport: 'HEL',
    highlight: 'Nordic Tech & EU Stay',
    cost: '৳10.4L – ৳19.5L / yr',
    badge: '15 Universities',
    unis: 15,
    intake: 'AUG · JAN',
  },
  {
    country: 'China',
    code: 'China',
    flag: '🇨🇳',
    airport: 'PEK',
    highlight: 'CSC Scholarships',
    cost: '৳4.3L – ৳10.5L / yr',
    badge: 'Top STEM Hubs',
    unis: 11,
    intake: 'MAR · SEP',
  },
  {
    country: 'South Korea',
    code: 'SouthKorea',
    flag: '🇰🇷',
    airport: 'ICN',
    highlight: 'D-2 Student Visa',
    cost: '৳7.4L – ৳11.4L / yr',
    badge: 'Tech & Research',
    unis: 10,
    intake: 'MAR · SEP',
  },
  {
    country: 'Hungary',
    code: 'Hungary',
    flag: '🇭🇺',
    airport: 'BUD',
    highlight: 'Stipendium Hungaricum',
    cost: '৳5.4L – ৳16.5L / yr',
    badge: 'EU Schengen',
    unis: 7,
    intake: 'FEB · SEP',
  },
  {
    country: 'Lithuania',
    code: 'Lithuania',
    flag: '🇱🇹',
    airport: 'VNO',
    highlight: 'Affordable EU Degrees',
    cost: '৳4.1L – ৳13.5L / yr',
    badge: 'EU Job Seeker',
    unis: 6,
    intake: 'FEB · SEP',
  },
];

const DEMO_UNIS = [
  {
    _id: 'melbourne',
    name: 'University of Melbourne',
    country: 'Australia',
    flag: '🇦🇺',
    city: 'Melbourne',
    qs: 13,
    ielts: 6.5,
    gpaMin: 3.7,
    tuition: '৳35.2L',
    scholarship: 50,
    intake: 'Feb · Jul',
    levels: ['Bachelor', 'Master'],
    subjects: ['Computer Science & IT', 'Software Engineering & AI', 'Business & Administration', 'Finance & Accounting'],
    psw: 'PSW 2–4 yrs',
  },
  {
    _id: 'aalto',
    name: 'Aalto University',
    country: 'Finland',
    flag: '🇫🇮',
    city: 'Espoo',
    qs: 113,
    ielts: 6.0,
    gpaMin: 3.5,
    tuition: '৳12.0L',
    scholarship: 50,
    intake: 'Aug · Jan',
    levels: ['Bachelor', 'Master'],
    subjects: ['Computer Science & IT', 'Software Engineering & AI', 'Electrical & Electronic Engineering', 'Graphic Design & Architecture'],
    psw: '2-yr job-seeker',
  },
  {
    _id: 'snu',
    name: 'Seoul National University',
    country: 'South Korea',
    flag: '🇰🇷',
    city: 'Seoul',
    qs: 31,
    ielts: 6.5,
    gpaMin: 3.6,
    tuition: '৳8.5L',
    scholarship: 100,
    intake: 'Mar · Sep',
    levels: ['Bachelor', 'Master'],
    subjects: ['Computer Science & IT', 'Software Engineering & AI', 'Mechanical Engineering', 'Business & Administration'],
    psw: 'D-10 job visa',
  },
  {
    _id: 'um',
    name: 'Universiti Malaya',
    country: 'Malaysia',
    flag: '🇲🇾',
    city: 'Kuala Lumpur',
    qs: 60,
    ielts: 5.5,
    gpaMin: 3.0,
    tuition: '৳6.2L',
    scholarship: 40,
    intake: 'Feb · Sep',
    levels: ['Bachelor', 'Master'],
    subjects: ['Computer Science & IT', 'Business & Administration', 'Finance & Accounting', 'Law & Legal Studies'],
    psw: 'EMGS 3 wks',
  },
  {
    _id: 'debrecen',
    name: 'University of Debrecen',
    country: 'Hungary',
    flag: '🇭🇺',
    city: 'Debrecen',
    qs: 574,
    ielts: 5.5,
    gpaMin: 2.8,
    tuition: '৳5.8L',
    scholarship: 100,
    intake: 'Feb · Sep',
    levels: ['Bachelor', 'Master'],
    subjects: ['Medicine & Public Health', 'Computer Science & IT', 'Civil Engineering', 'Business & Administration'],
    psw: 'Stipendium Hungaricum',
  },
  {
    _id: 'ktu',
    name: 'Kaunas University of Technology',
    country: 'Lithuania',
    flag: '🇱🇹',
    city: 'Kaunas',
    qs: 751,
    ielts: 5.5,
    gpaMin: 2.7,
    tuition: '৳4.5L',
    scholarship: 50,
    intake: 'Feb · Sep',
    levels: ['Bachelor', 'Master'],
    subjects: ['Software Engineering & AI', 'Cybersecurity & Networking', 'Mechanical Engineering'],
    psw: '9-mo EU job-seeker',
  },
];

function computeArenaMatchScore(u, gpa, ielts, subject) {
  let score = 68;
  if (gpa >= u.gpaMin) score += Math.min(18, Math.round((gpa - u.gpaMin) * 14) + 8);
  else score -= Math.round((u.gpaMin - gpa) * 28);
  if (ielts >= u.ielts) score += Math.min(10, Math.round((ielts - u.ielts) * 10) + 5);
  else score -= Math.round((u.ielts - ielts) * 24);
  if (subject && u.subjects?.includes(subject)) score += 6;
  return Math.max(25, Math.min(98, score));
}

/* ═══════════ HERO ═══════════ */

const BOARD_STATUSES = ['BOARDING', 'ON TIME', 'LAST CALL', 'CHECK-IN'];

function useDhakaClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Dhaka',
  }).format(now);
}

function DepartureBoard() {
  const clock = useDhakaClock();
  const [rows, setRows] = useState(() =>
    DEST_ITEMS.map((d, i) => ({ ...d, status: BOARD_STATUSES[i % 4], statusKey: 0 }))
  );
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % DEST_ITEMS.length;
        setRows((rs) =>
          rs.map((r, i) =>
            i === next
              ? {
                  ...r,
                  status: BOARD_STATUSES[(BOARD_STATUSES.indexOf(r.status) + 1) % 4],
                  statusKey: r.statusKey + 1,
                }
              : r
          )
        );
        return next;
      });
    }, 2300);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative rounded-[14px] border border-paper/15 bg-board shadow-lift overflow-visible">
      <div className="flex items-center justify-between px-5 h-12 border-b border-boardline bg-paper/[0.03] rounded-t-[14px]">
        <MonoTag className="text-amber">Departures · Intakes</MonoTag>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-paper/45">DAC {clock}</span>
          <span className="w-2 h-2 rounded-full bg-amber blink" />
        </div>
      </div>

      <div className="px-2 py-2">
        {rows.map((r, i) => (
          <div
            key={r.code}
            className={`grid grid-cols-[52px_1fr_auto] sm:grid-cols-[56px_1fr_74px_92px] items-center gap-2 px-3 py-[9px] rounded-[8px] transition-colors duration-300 ${
              active === i ? 'row-active' : 'hover:bg-paper/[0.04]'
            }`}
          >
            <span className="font-mono font-semibold text-[13px] text-amber tracking-wider">
              {r.airport}
            </span>
            <span className="font-mono text-[12.5px] text-paper/85 truncate flex items-center gap-2">
              <span className="text-[14px]">{r.flag}</span> {r.country}
            </span>
            <span className="hidden sm:block font-mono text-[11px] text-paper/45">{r.intake}</span>
            <span
              key={r.statusKey}
              className="flap-in justify-self-end font-mono font-semibold text-[10px] tracking-[0.14em] px-2 py-1 rounded-[5px] border border-amber/40 text-amber bg-amber/10 text-center"
            >
              {r.status}
            </span>
          </div>
        ))}
      </div>

      <div className="px-5 h-10 border-t border-boardline flex items-center justify-between">
        <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-paper/35">
          75+ universities · 7 gates
        </span>
        <Barcode className="h-5 w-24 text-paper/40" bars={26} />
      </div>

      {/* Floating AI-match preview card */}
      <div
        className="absolute -bottom-9 -left-4 sm:-left-10 w-[290px] floaty"
        style={{ '--fl-rot': '-2deg' }}
      >
        <div className="bg-paper text-ink rounded-[12px] border border-ink shadow-lift p-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <MonoTag className="text-brand">AI compatibility preview</MonoTag>
            <Stamp tone="green" rotate={7}>94% match</Stamp>
          </div>
          <p className="font-display font-semibold text-[1.15rem] mt-2.5 leading-tight">
            Aalto University{' '}
            <span className="text-ink-faint font-body font-medium text-[13px]">· Finland 🇫🇮</span>
          </p>
          <p className="text-[12.5px] text-ink-soft mt-1">IELTS 6.0 · Merit scholarship eligible</p>
          <div className="mt-3 pt-3 border-t border-dashed border-ink/25 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-faint">
              Net cost ৳12.0L/yr
            </span>
            <Barcode className="h-4 w-16 text-ink/50" bars={18} />
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketSearch() {
  const navigate = useNavigate();
  const [country, setCountry] = useState('');
  const [level, setLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [maxIelts, setMaxIelts] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (country) p.set('country', country);
    if (level) p.set('level', level);
    if (subject) p.set('subject', subject);
    if (maxIelts) p.set('maxIelts', maxIelts);
    navigate(`${ROUTES.UNIVERSITIES}${p.toString() ? `?${p.toString()}` : ''}`);
  };

  const field =
    'h-11 w-full bg-paper-warm border border-ink/20 rounded-[8px] px-3 text-[13px] font-semibold text-ink outline-none focus:border-ink focus:ring-2 focus:ring-amber/50 transition cursor-pointer appearance-none';

  return (
    <form
      onSubmit={submit}
      className="relative mt-9 bg-paper text-ink rounded-[12px] border-2 border-ink shadow-hard-amber p-3 grid grid-cols-2 md:grid-cols-[1fr_1fr_1.2fr_0.9fr_auto] gap-2.5"
    >
      <label className="flex flex-col gap-1">
        <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-ink-faint pl-1">
          Destination
        </span>
        <select
          className={field}
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          aria-label="Destination country"
        >
          <option value="">Any country · 75 unis</option>
          {DEST_ITEMS.map((d) => (
            <option key={d.country} value={d.country}>
              {d.flag} {d.country}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-ink-faint pl-1">
          Degree
        </span>
        <select
          className={field}
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Degree level"
        >
          <option value="">Any degree</option>
          <option value="Bachelor">Bachelor</option>
          <option value="Master">Master</option>
        </select>
      </label>

      <label className="flex flex-col gap-1 col-span-2 md:col-span-1">
        <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-ink-faint pl-1">
          Subject
        </span>
        <select
          className={field}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-label="Subject"
        >
          <option value="">Any subject</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-ink-faint pl-1">
          IELTS
        </span>
        <select
          className={field}
          value={maxIelts}
          onChange={(e) => setMaxIelts(e.target.value)}
          aria-label="Maximum IELTS"
        >
          <option value="">Any score</option>
          <option value="5.5">≤ 5.5</option>
          <option value="6.0">≤ 6.0</option>
          <option value="6.5">≤ 6.5</option>
        </select>
      </label>

      <div className="col-span-2 md:col-span-1 flex items-end">
        <button
          type="submit"
          className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 bg-ink text-paper rounded-[8px] font-bold text-[13.5px] hover:bg-brand transition-colors cursor-pointer group"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            className="text-amber group-hover:rotate-12 transition-transform"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          Find Matches
        </button>
      </div>

      <div className="absolute -right-2 -top-2 hidden lg:block">
        <Stamp tone="red" rotate={8}>No agent fee</Stamp>
      </div>
    </form>
  );
}

function Hero() {
  return (
    <section className="relative bg-ink text-paper overflow-hidden meridians noise">
      {/* ambient glows */}
      <div className="absolute -top-32 right-[-10%] w-[560px] h-[560px] rounded-full bg-brand/25 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-30%] left-[-8%] w-[480px] h-[480px] rounded-full bg-navy blur-[110px] pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-5 pt-14 md:pt-20 pb-28 md:pb-32 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          <div className="lg:col-span-7 rise-in">
            <MonoTag className="text-amber inline-flex items-center gap-2.5 border border-amber/35 bg-amber/10 rounded-full px-4 py-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber blink" />
              75+ partner universities · 2026–2027 intakes open
            </MonoTag>

            <h1 className="font-display font-semibold text-[clamp(2.7rem,6vw,4.5rem)] leading-[1.03] tracking-tight mt-6">
              Your global degree starts with{' '}
              <span className="relative inline-block italic text-amber">
                real eligibility.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 300 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9 C 60 3, 150 2, 297 7"
                    stroke="#f4b53f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray="1 7"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-7 text-[15.5px] sm:text-[16.5px] leading-relaxed text-paper/70 max-w-xl">
              Compare <strong className="text-paper font-semibold">75+ universities</strong> across Australia,
              Malaysia, Finland, China, South Korea, Hungary and Lithuania. Check your AI match score,
              calculate net costs in BDT, and apply <strong className="text-paper font-semibold">100% online</strong>.
            </p>

            <TicketSearch />

            <p className="mt-4 font-mono text-[10px] tracking-[0.2em] uppercase text-paper/40">
              No charge to check · Match score in ~60 seconds · Verified partner universities only
            </p>
          </div>

          <div className="lg:col-span-5 rise-in" style={{ animationDelay: '150ms' }}>
            <DepartureBoard />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════ DESTINATIONS MOSAIC ═══════════ */

const MOSAIC_SPAN = {
  Australia: 'sm:col-span-2 sm:row-span-2',
  Malaysia: 'sm:col-span-2',
  Lithuania: 'sm:col-span-2',
};

function DestinationCard({ d, i }) {
  return (
    <Reveal
      as="article"
      delay={(i % 3) * 90}
      className={`${MOSAIC_SPAN[d.country] ?? ''} group relative rounded-[14px] overflow-hidden border border-ink/20 bg-ink min-h-[230px] sm:min-h-[250px] flex flex-col justify-end shadow-ticket hover:shadow-lift transition-shadow duration-300`}
    >
      <img
        src={getCountryImage(d.country)}
        alt={`${d.country} university destination`}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-[1.07]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/5" />
      <div className="absolute top-4 left-4 font-mono font-semibold text-[11px] tracking-[0.24em] text-amber bg-ink/55 backdrop-blur-sm px-2.5 py-1 rounded-[6px] border border-amber/30">
        {d.airport}
      </div>
      <div className="absolute top-4 right-4">
        <Stamp tone="amber" rotate={5}>{d.badge}</Stamp>
      </div>

      <div className="relative p-5 sm:p-6">
        <h3 className="font-display font-semibold text-paper text-[1.65rem] leading-none flex items-center gap-2.5">
          {d.country} <span className="text-[1.2rem]">{d.flag}</span>
        </h3>
        <p className="mt-2.5 text-[12.5px] text-paper/75 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-amber font-semibold">{d.highlight}</span>
          <span className="text-paper/35">·</span>
          <span className="font-mono">{d.cost}</span>
        </p>
        <div className="mt-4 flex items-center gap-3 text-[12px] font-bold">
          <Link
            to={ROUTES.GUIDELINES(d.code)}
            className="u-sweep text-amber inline-flex items-center gap-1.5 uppercase font-mono tracking-[0.14em] text-[10.5px]"
          >
            Visa guide <span aria-hidden="true">↗</span>
          </Link>
          <span className="w-px h-4 bg-paper/25" />
          <Link
            to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(d.country)}`}
            className="inline-flex items-center gap-1.5 uppercase font-mono tracking-[0.14em] text-[10.5px] text-paper/80 hover:text-paper transition-colors group/vu"
          >
            {d.unis} universities
            <span className="transition-transform group-hover/vu:translate-x-1" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

function Destinations() {
  return (
    <section className="max-w-[1240px] mx-auto px-5 py-20 md:py-28">
      <SectionHead
        kicker="Featured destinations"
        title={
          <>
            Seven gates out of <em className="italic text-brand">Dhaka.</em>
          </>
        }
        copy="Every destination verified for Bangladeshi students — tuition in BDT, real visa timelines, work rights and intakes, side by side."
        right={
          <DepartureLinkButton to={ROUTES.UNIVERSITIES} variant="ghost" size="md">
            View all 75 universities
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </DepartureLinkButton>
        }
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[250px] sm:auto-rows-[230px] gap-4 sm:gap-5">
        {DEST_ITEMS.map((d, i) => (
          <DestinationCard key={d.country} d={d} i={i} />
        ))}
      </div>
    </section>
  );
}

/* ═══════════ MATCH CHECKER (interactive) ═══════════ */

function MatchChecker() {
  const [gpa, setGpa] = useState(3.6);
  const [ielts, setIelts] = useState(6.0);
  const [level, setLevel] = useState('Any');
  const [subject, setSubject] = useState('');

  const results = useMemo(() => {
    return DEMO_UNIS.filter((u) => level === 'Any' || u.levels.includes(level))
      .map((u) => ({ u, score: computeArenaMatchScore(u, gpa, ielts, subject) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [gpa, ielts, level, subject]);

  const fill = ((gpa - 2) / 3) * 100;

  return (
    <section className="relative bg-navy text-paper overflow-hidden meridians noise">
      <div className="absolute top-[-40%] left-[30%] w-[520px] h-[520px] rounded-full bg-brand/30 blur-[140px] pointer-events-none" />
      <div className="max-w-[1240px] mx-auto px-5 py-20 md:py-28 relative">
        <SectionHead
          dark
          kicker="Eligibility check-in counter"
          title={
            <>
              Your match score, <em className="italic text-amber">before</em> you pay anyone.
            </>
          }
          copy="Drag your GPA, pick your IELTS — the engine scores you against real admission thresholds, the same way the full AI match works after you register."
          right={
            <div className="hidden md:block">
              <Stamp tone="amber" rotate={-4} className="!text-[12px]">Live demo</Stamp>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-6 lg:gap-10 items-start">
          {/* Controls — ticket style */}
          <Reveal className="bg-board border border-paper/12 rounded-[14px] p-6 sm:p-8 shadow-lift">
            <div className="flex items-center justify-between mb-7">
              <MonoTag className="text-amber">Passenger profile</MonoTag>
              <Barcode className="h-4 w-20 text-paper/30" bars={20} />
            </div>

            <div className="space-y-7">
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label htmlFor="gpa" className="text-[13px] font-semibold text-paper/80">
                    GPA{' '}
                    <span className="font-mono text-[10px] text-paper/40 uppercase tracking-widest">
                      (out of 5.0)
                    </span>
                  </label>
                  <span className="font-display font-semibold text-[1.7rem] text-amber leading-none tabular-nums">
                    {gpa.toFixed(1)}
                  </span>
                </div>
                <input
                  id="gpa"
                  type="range"
                  min={2}
                  max={5}
                  step={0.1}
                  value={gpa}
                  onChange={(e) => setGpa(Number(e.target.value))}
                  className="lever w-full"
                  style={{ '--fill': `${fill}%` }}
                />
                <div className="flex justify-between font-mono text-[9.5px] text-paper/35 mt-1.5">
                  <span>2.0</span>
                  <span>HSC / BACHELOR</span>
                  <span>5.0</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-[13px] font-semibold text-paper/80 mb-2.5">IELTS band</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[5.0, 5.5, 6.0, 6.5, 7.0].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setIelts(b)}
                        className={`h-9 px-3 rounded-[7px] border font-mono text-[12px] font-semibold transition-all cursor-pointer ${
                          ielts === b
                            ? 'bg-amber text-ink border-amber shadow-hard-amber'
                            : 'border-paper/20 text-paper/70 hover:border-amber/60 hover:text-amber'
                        }`}
                      >
                        {b.toFixed(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-[13px] font-semibold text-paper/80 mb-2.5">Degree level</span>
                  <div className="flex gap-1.5">
                    {['Any', 'Bachelor', 'Master'].map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setLevel(l)}
                        className={`h-9 px-3.5 rounded-[7px] border text-[12px] font-bold transition-all cursor-pointer ${
                          level === l
                            ? 'bg-paper text-ink border-paper'
                            : 'border-paper/20 text-paper/70 hover:border-paper/60'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-semibold text-paper/80 mb-2.5">
                  Target subject <span className="font-normal text-paper/40">(optional)</span>
                </span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-label="Target subject"
                  className="w-full h-11 bg-ink border border-paper/20 rounded-[8px] px-3 text-[13px] font-semibold text-paper outline-none focus:border-amber cursor-pointer"
                >
                  <option value="">Any subject</option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Reveal>

          {/* Results */}
          <div className="space-y-4">
            {results.map(({ u, score }, i) => (
              <Reveal
                key={u._id}
                delay={i * 100}
                className="bg-paper text-ink rounded-[12px] border border-ink p-4 sm:p-5 flex items-center gap-4 sm:gap-6 shadow-ticket hover:shadow-lift hover:-translate-y-0.5 transition-all duration-300"
              >
                <MatchRing score={score} size={76} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[15px]">{u.flag}</span>
                    <h3 className="font-display font-semibold text-[1.15rem] leading-tight truncate">
                      {u.name}
                    </h3>
                  </div>
                  <p className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-ink-faint mt-1">
                    {u.city} · {u.country} · QS {u.qs}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-[5px] border ${
                        ielts >= u.ielts
                          ? 'border-stamp/40 text-stamp bg-stamp/10'
                          : 'border-stampred/40 text-stampred bg-stampred/5'
                      }`}
                    >
                      IELTS {ielts >= u.ielts ? '✓' : `needs ${u.ielts}`}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-[5px] border ${
                        gpa >= u.gpaMin
                          ? 'border-stamp/40 text-stamp bg-stamp/10'
                          : 'border-stampred/40 text-stampred bg-stampred/5'
                      }`}
                    >
                      GPA {gpa >= u.gpaMin ? '✓' : `min ${u.gpaMin}`}
                    </span>
                    {u.scholarship >= 40 && (
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-[5px] border border-amber-deep/50 text-amber-deep bg-amber/15">
                        up to {u.scholarship}% scholarship
                      </span>
                    )}
                  </div>
                </div>
                <div className="hidden sm:flex flex-col items-end gap-2 shrink-0">
                  <span className="font-mono text-[11px] text-ink-soft">
                    {u.tuition}
                    <span className="text-ink-faint">/yr</span>
                  </span>
                  <Link
                    to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(u.country)}`}
                    className="font-mono text-[10px] tracking-[0.16em] uppercase text-brand font-semibold hover:underline"
                  >
                    Details →
                  </Link>
                </div>
              </Reveal>
            ))}

            <Reveal delay={320} className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <DepartureLinkButton to={ROUTES.REGISTER} variant="primary" size="md">
                Unlock full AI match — free
              </DepartureLinkButton>
              <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-paper/45">
                Scores all 75+ partners after sign-up
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════ HOW IT WORKS — flight path ═══════════ */

const STEPS = [
  {
    n: '01',
    gate: 'A',
    title: 'Check real eligibility',
    desc: 'Test your HSC / Bachelor GPA and IELTS score against 150+ courses and compare net costs in BDT before you commit a taka.',
  },
  {
    n: '02',
    gate: 'B',
    title: 'Apply direct — or via admin',
    desc: 'Upload your transcripts once, then submit directly to partner universities or route through Admin quality verification.',
  },
  {
    n: '03',
    gate: 'C',
    title: 'Track offers & visa',
    desc: 'Receive offer letters, message admissions staff in-app, and follow your country-specific visa checklist to departure day.',
  },
];

function HowItWorks() {
  return (
    <section className="relative bg-paper py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 dotmap-light opacity-40 pointer-events-none" />
      <div className="max-w-[1240px] mx-auto px-5 relative">
        <SectionHead
          kicker="How StudyBuddy works"
          title={
            <>
              From transcript to <em className="italic text-brand">boarding</em> in three gates.
            </>
          }
          copy="One transparent gateway connecting students, partner consultancies and university admissions teams."
        />

        <div className="relative">
          <svg
            className="absolute top-[27px] left-0 w-full h-10 hidden lg:block"
            viewBox="0 0 1200 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M60 20 H 1140"
              stroke="rgba(10,27,34,0.35)"
              strokeWidth="2.5"
              strokeDasharray="10 12"
              className="dash-flow"
              strokeLinecap="round"
            />
            <path
              d="M1090 20 l38 0 -14 -9 M1128 20 l-14 9"
              stroke="rgba(10,27,34,0.5)"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10 relative">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 130} className="group">
                <div className="flex items-center gap-4 mb-5">
                  <div className="relative z-10 w-[54px] h-[54px] rounded-full bg-paper border-2 border-ink grid place-items-center font-mono font-bold text-[13px] shadow-hard group-hover:bg-amber transition-colors duration-300 shrink-0">
                    {s.gate}
                  </div>
                  <div className="h-px flex-1 bg-ink/15 lg:hidden" />
                  <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-ink-faint">
                    Step {s.n}
                  </span>
                </div>
                <div className="bg-paper border border-ink/20 rounded-[12px] p-6 h-full hover:border-ink hover:shadow-ticket hover:-translate-y-1 transition-all duration-300">
                  <h3 className="font-display font-semibold text-[1.45rem] leading-tight">{s.title}</h3>
                  <p className="mt-3 text-[13.5px] leading-relaxed text-ink-soft">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal
          delay={200}
          className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[10.5px] tracking-[0.18em] uppercase text-ink-faint"
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-stamp" /> Verified admissions data
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-deep" /> BDT cost transparency
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand" /> In-app admissions chat
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-stampred" /> Visa checklist tracking
          </span>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════ SPOTLIGHT ROWS ═══════════ */

function Spotlight() {
  const [compare, setCompare] = useState(getCompareList);
  const { data: apiRes } = useUniversities({ limit: 5 });

  useEffect(() => {
    const sync = () => setCompare(getCompareList());
    window.addEventListener('compare-updated', sync);
    return () => window.removeEventListener('compare-updated', sync);
  }, []);

  const picks = useMemo(() => {
    const live = apiRes?.data;
    if (live?.length) {
      return live.slice(0, 5).map((u, idx) => {
        const c = u.courses?.[0];
        const minT = u.courses?.length ? Math.min(...u.courses.map((x) => x.tuitionPerYear)) : 0;
        const ieltsReq = c?.requirements?.minEnglishScore ?? 6.0;
        const gpaMin = c?.requirements?.minGpa ?? 2.8;
        const flagMatch = DEST_ITEMS.find((d) => d.country.toLowerCase() === u.country?.toLowerCase());
        const score = computeArenaMatchScore(
          { gpaMin, ielts: ieltsReq, subjects: [] },
          3.6,
          6.0,
          ''
        );
        return {
          _id: u._id,
          name: u.name,
          country: u.country,
          city: u.city,
          flag: flagMatch?.flag || '🌍',
          qs: [13, 113, 31, 60, 574][idx % 5],
          intake: flagMatch?.intake || 'Feb · Sep',
          tuition: minT ? `৳${(minT / 100000).toFixed(1)}L` : 'TBA',
          ielts: ieltsReq,
          scholarship: u.scholarships?.length ? 50 : 25,
          psw: u.postStudyWorkAvailable !== false ? 'Post-Study Work' : '',
          score,
          raw: u,
        };
      });
    }
    return DEMO_UNIS.slice(0, 5).map((u) => ({
      ...u,
      score: computeArenaMatchScore(u, 3.6, 6.0, ''),
      raw: u,
    }));
  }, [apiRes]);

  return (
    <section className="bg-paper-deep border-y border-linex py-20 md:py-28">
      <div className="max-w-[1240px] mx-auto px-5">
        <SectionHead
          kicker="On the radar this week"
          title={
            <>
              Departures with the strongest <em className="italic text-brand">scholarship</em> pull.
            </>
          }
          copy="Scored against a sample profile — GPA 3.6, IELTS 6.0. Your numbers, your ranking."
          right={
            <DepartureLinkButton to={ROUTES.COMPARE} variant="ghost" size="md">
              Compare tray ({compare.length}/4) →
            </DepartureLinkButton>
          }
        />

        <div className="border border-ink rounded-[14px] bg-paper overflow-hidden shadow-ticket">
          <div className="hidden md:grid grid-cols-[44px_2fr_1fr_1fr_1fr_110px_130px] gap-4 px-6 py-3 border-b border-ink bg-ink text-paper font-mono text-[9.5px] tracking-[0.22em] uppercase">
            <span>#</span>
            <span>University</span>
            <span>Tuition / yr</span>
            <span>IELTS</span>
            <span>Scholarship</span>
            <span>Match</span>
            <span className="text-right">Actions</span>
          </div>
          {picks.map((u, i) => {
            const inCompare = compare.some((c) => c._id === u._id);
            return (
              <Reveal
                key={u._id}
                delay={i * 70}
                className="grid grid-cols-1 md:grid-cols-[44px_2fr_1fr_1fr_1fr_110px_130px] gap-2 md:gap-4 px-5 md:px-6 py-4 items-center border-b border-dashed border-ink/15 last:border-0 hover:bg-amber/[0.07] transition-colors group"
              >
                <span className="hidden md:block font-mono text-[12px] text-ink-faint">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-[20px] shrink-0">{u.flag}</span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-[1.1rem] leading-tight truncate">{u.name}</p>
                    <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-ink-faint mt-0.5 truncate">
                      {u.city} · QS {u.qs} · {u.intake}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[12.5px] text-ink-soft">{u.tuition}</span>
                <span className="font-mono text-[12.5px] text-ink-soft">≥ {Number(u.ielts).toFixed(1)}</span>
                <span className="font-mono text-[12.5px]">
                  <span className={u.scholarship >= 50 ? 'text-stamp font-semibold' : 'text-ink-soft'}>
                    up to {u.scholarship}%
                  </span>
                  {u.psw && <span className="block text-[10px] text-ink-faint">{u.psw}</span>}
                </span>
                <div>
                  <MatchRing score={u.score} size={52} />
                </div>
                <div className="flex md:justify-end items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompare(toggleCompareUni(u.raw))}
                    aria-pressed={inCompare}
                    className={`h-9 px-3 rounded-[7px] border font-mono text-[10px] tracking-[0.12em] uppercase font-semibold transition-all cursor-pointer ${
                      inCompare
                        ? 'bg-brand text-paper border-brand'
                        : 'border-ink/30 text-ink-soft hover:border-ink hover:text-ink'
                    }`}
                  >
                    {inCompare ? '✓ Added' : '+ Compare'}
                  </button>
                  <Link
                    to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(u.country)}`}
                    aria-label={`View ${u.name}`}
                    className="w-9 h-9 grid place-items-center rounded-[7px] border border-ink/30 text-ink hover:bg-ink hover:text-amber transition-colors"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════ EVENTS — boarding passes ═══════════ */

const EVENTS = [
  {
    month: 'AUG',
    day: '15',
    year: '2026',
    type: 'Virtual seminar',
    typeTone: 'amber',
    title: 'Global Admissions & Scholarship Expo — Australia & Malaysia',
    desc: 'Direct Q&A with admissions officers on 2026–27 intakes, tuition waivers and visa documentation.',
    time: '04:00 PM BST',
    place: 'Live on Zoom',
  },
  {
    month: 'SEP',
    day: '02',
    year: '2026',
    type: 'Dhaka spot assessment',
    typeTone: 'green',
    title: 'European & Nordic Degree Day — Finland, Hungary & Lithuania',
    desc: 'Bring your HSC/Bachelor transcripts for same-day eligibility evaluation and Stipendium Hungaricum prep.',
    time: '11:00 AM BST',
    place: 'Dhanmondi, Dhaka',
  },
];

function EventPass({ ev, i }) {
  return (
    <Reveal delay={i * 120} className="group">
      <div className="relative flex bg-paper border-2 border-ink rounded-[14px] shadow-hard hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-200 overflow-hidden">
        <div className="relative bg-ink text-paper flex flex-col items-center justify-center gap-1 py-8 px-3 w-[104px] sm:w-[128px] shrink-0">
          <span className="font-mono text-[10px] tracking-[0.3em] text-amber">{ev.month}</span>
          <span className="font-display font-semibold text-[2.6rem] leading-none">{ev.day}</span>
          <span className="font-mono text-[10px] text-paper/50">{ev.year}</span>
          <Barcode className="absolute bottom-3 h-4 w-14 text-paper/35" bars={14} />
        </div>
        <div className="perf-y relative w-0 shrink-0">
          <span className="notch -top-[10px]" />
          <span className="notch -bottom-[10px]" />
        </div>
        <div className="p-5 sm:p-6 relative flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`font-mono text-[9.5px] tracking-[0.2em] uppercase px-2.5 py-1 rounded-[5px] font-semibold ${
                ev.typeTone === 'amber' ? 'bg-amber text-ink' : 'bg-stamp text-paper'
              }`}
            >
              {ev.type}
            </span>
            <span className="font-mono text-[10px] text-ink-faint">SEAT FREE · RSVP</span>
          </div>
          <h3 className="font-display font-semibold text-[1.3rem] leading-snug mt-3">{ev.title}</h3>
          <p className="text-[13px] text-ink-soft leading-relaxed mt-2">{ev.desc}</p>
          <div className="mt-4 pt-4 border-t border-dashed border-ink/25 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="font-mono text-[11px] text-ink-soft flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
              {ev.time}
            </span>
            <span className="font-mono text-[11px] text-ink-soft flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {ev.place}
            </span>
            <Link
              to={ROUTES.REGISTER}
              className="ml-auto font-mono text-[10.5px] tracking-[0.16em] uppercase font-semibold text-brand u-sweep cursor-pointer"
            >
              Reserve seat
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function Events() {
  return (
    <section className="max-w-[1240px] mx-auto px-5 py-20 md:py-28">
      <SectionHead
        kicker="Expos & seminars"
        title={
          <>
            Meet the universities <em className="italic text-brand">before</em> you fly.
          </>
        }
        copy="Virtual seminars and on-spot assessments in Dhaka — bring your HSC and IELTS transcripts."
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {EVENTS.map((ev, i) => (
          <EventPass key={ev.title} ev={ev} i={i} />
        ))}
      </div>
    </section>
  );
}

/* ═══════════ SERVICES TEASER ═══════════ */

const SVC_TILES = [
  { label: 'Hostels', price: 'from ৳14.5k/mo', icon: <path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6" /> },
  { label: 'Housing', price: 'from ৳22k/mo', icon: <path d="M3 11 12 3l9 8M5 10v11h14V10M9 21v-6h6v6" /> },
  { label: 'Health insurance', price: 'from ৳15.2k/yr', icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /> },
  { label: 'Airport pickup', price: 'from ৳9.8k/trip', icon: <path d="M2 16l20-8-9 10-2-7-9-3Z" /> },
];

function ServicesTeaser() {
  return (
    <section className="max-w-[1240px] mx-auto px-5 py-20 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-10 items-center">
        <Reveal>
          <MonoTag className="text-brand">
            <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
            Support marketplace
          </MonoTag>
          <h2 className="font-display font-semibold text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.1] tracking-tight mt-3">
            Landing is half the battle. <em className="italic text-brand">We handle the rest.</em>
          </h2>
          <p className="mt-4 text-[14.5px] text-ink-soft leading-relaxed max-w-md">
            Verified student accommodation, overseas health cover and arrival pickup for Bangladeshi
            students — a zero-storage-fee showcase from vetted providers.
          </p>
          <div className="mt-6">
            <DepartureLinkButton to="/services" variant="ink" size="md">
              Browse the marketplace →
            </DepartureLinkButton>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-4">
          {SVC_TILES.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <Link
                to="/services"
                className="group flex flex-col gap-4 bg-paper-warm border border-ink/20 rounded-[12px] p-5 hover:border-ink hover:shadow-ticket hover:-translate-y-1 transition-all duration-300"
              >
                <span className="w-10 h-10 grid place-items-center rounded-[8px] bg-ink text-amber group-hover:bg-brand transition-colors duration-300">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {s.icon}
                  </svg>
                </span>
                <div>
                  <p className="font-display font-semibold text-[1.15rem] leading-tight">{s.label}</p>
                  <p className="font-mono text-[11px] text-ink-faint mt-1">{s.price}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════ PORTALS ═══════════ */

const PORTALS = [
  {
    role: 'Student',
    code: 'STU',
    desc: 'Track offers, documents and your visa stage in one dashboard.',
    icon: <path d="M22 10 12 5 2 10l10 5 10-5v6M6 12.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />,
  },
  {
    role: 'Agent',
    code: 'AGT',
    desc: 'Manage your student pipeline and commission pipeline transparently.',
    icon: <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  },
  {
    role: 'University',
    code: 'UNI',
    desc: 'Admissions inbox — review, request docs and issue offers.',
    icon: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" />,
  },
  {
    role: 'Admin',
    code: 'ADM',
    desc: 'Quality verification gateway keeping every listing honest.',
    icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4" />,
  },
];

function Portals() {
  return (
    <section className="relative bg-ink text-paper py-20 md:py-24 overflow-hidden noise">
      <div className="absolute inset-0 dotmap opacity-50" />
      <div className="max-w-[1240px] mx-auto px-5 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <MonoTag className="text-amber">
              <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
              One gateway · four counters
            </MonoTag>
            <h2 className="font-display font-semibold text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.08] tracking-tight mt-3">
              Every role gets its <em className="italic text-amber">own desk.</em>
            </h2>
          </div>
          <p className="text-[14px] text-paper/60 max-w-sm leading-relaxed">
            The same verified data flows to students, partner consultancies, university admissions teams and StudyBuddy admins.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PORTALS.map((p, i) => (
            <Reveal key={p.role} delay={i * 90}>
              <Link
                to={ROUTES.LOGIN}
                className="group block h-full bg-paper/[0.04] border border-paper/12 rounded-[12px] p-6 hover:bg-paper/[0.08] hover:border-amber/50 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 grid place-items-center rounded-[9px] bg-amber/12 border border-amber/30 text-amber">
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {p.icon}
                    </svg>
                  </span>
                  <span className="font-mono text-[9.5px] tracking-[0.26em] text-paper/35">DESK {p.code}</span>
                </div>
                <h3 className="font-display font-semibold text-[1.3rem] mt-5">{p.role} Portal</h3>
                <p className="text-[12.5px] text-paper/60 leading-relaxed mt-2">{p.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-amber opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  Sign in →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════ FINAL CTA ═══════════ */

function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-t-2 border-ink">
      <img
        src={ARENA_CTA_IMG}
        alt="Students walking on an international campus"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
      <div className="relative max-w-[1240px] mx-auto px-5 py-24 md:py-32">
        <Reveal className="max-w-2xl">
          <MonoTag className="text-amber">
            <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
            Final call
          </MonoTag>
          <h2 className="font-display font-semibold text-[clamp(2.2rem,4.8vw,3.6rem)] leading-[1.05] tracking-tight text-paper mt-4">
            Ready to begin your higher education <em className="italic text-amber">abroad?</em>
          </h2>
          <p className="mt-5 text-[15.5px] leading-relaxed text-paper/75 max-w-lg">
            Register your profile in 2 minutes. Our AI matching engine calculates your compatibility
            with 75+ partner universities — free, transparent, in BDT.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <DepartureLinkButton to={ROUTES.REGISTER} variant="primary" size="lg">
              Create free account
            </DepartureLinkButton>
            <a
              href="tel:+8801805758888"
              className="inline-flex items-center gap-2.5 h-12 px-6 rounded-[10px] border border-paper/40 text-paper font-bold text-[14px] hover:border-amber hover:text-amber transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2Z" />
              </svg>
              Talk to a counsellor
            </a>
          </div>
          <p className="mt-6 font-mono text-[10px] tracking-[0.2em] uppercase text-paper/40">
            🇲🇾 7 countries · +880 1805-758888 · Dhaka &amp; Chattogram
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════ PAGE ═══════════ */

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <Destinations />
      <MatchChecker />
      <HowItWorks />
      <Spotlight />
      <Events />
      <ServicesTeaser />
      <Portals />
      <FinalCTA />
    </>
  );
}
