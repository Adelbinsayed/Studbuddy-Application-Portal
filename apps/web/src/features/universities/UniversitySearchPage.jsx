import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X, Search, GraduationCap, SlidersHorizontal, Sparkles, Scale } from 'lucide-react';
import {
  Barcode,
  DepartureButton,
  MatchRing,
  MonoTag,
  Reveal,
  Stamp,
} from '../../components/ui/DepartureAtoms';
import { useUniversities } from '../../shared/api/useUniversities';
import { axiosClient } from '../../lib/axiosClient';
import { formatBDT, DESTINATIONS, SUBJECTS, getCountryImage } from '../../shared/utils';
import { ROUTES } from '../../lib/routes';
import { getCompareList, toggleCompareUni } from './ComparePage';

const COUNTRY_CODES = {
  Australia: { code: 'MEL / SYD', flag: '🇦🇺' },
  Malaysia: { code: 'KUL', flag: '🇲🇾' },
  Finland: { code: 'HEL', flag: '🇫🇮' },
  China: { code: 'PEK / PVG', flag: '🇨🇳' },
  'South Korea': { code: 'ICN', flag: '🇰🇷' },
  Hungary: { code: 'BUD', flag: '🇭🇺' },
  Lithuania: { code: 'VNO', flag: '🇱🇹' },
};

function computeCardScore(uni) {
  let score = 74;
  if (uni.applicationFeeBDT === 0) score += 8;
  if (uni.scholarships?.length > 0) score += 8;
  if (uni.postStudyWorkAvailable !== false) score += 5;
  const ielts = uni.courses?.[0]?.requirements?.minEnglishScore ?? 6.0;
  if (ielts <= 6.0) score += 3;
  return Math.min(98, score);
}

export default function UniversitySearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const forStudentId = searchParams.get('forStudentId') || '';
  const forStudentName = searchParams.get('forStudentName') || '';

  // Filters State
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || '');
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get('level') || '');
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || '');
  const [maxTuition, setMaxTuition] = useState(searchParams.get('maxTuition') || '');
  const [maxIelts, setMaxIelts] = useState(searchParams.get('maxIelts') || '');
  const [noAppFee, setNoAppFee] = useState(searchParams.get('noAppFee') === 'true');
  const [hasScholarship, setHasScholarship] = useState(searchParams.get('hasScholarship') === 'true');
  const [postStudyWork, setPostStudyWork] = useState(searchParams.get('postStudyWork') === 'true');
  const [searchQuery, setSearchQuery] = useState('');
  const [smartQuery, setSmartQuery] = useState('');
  const [smartLoading, setSmartLoading] = useState(false);
  const [compareItems, setCompareItems] = useState(getCompareList);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const paramCountry = searchParams.get('country') || '';
    const paramLevel = searchParams.get('level') || '';
    const paramSubject = searchParams.get('subject') || '';
    const paramIelts = searchParams.get('maxIelts') || '';
    setSelectedCountry(paramCountry);
    setSelectedLevel(paramLevel);
    setSelectedSubject(paramSubject);
    setMaxIelts(paramIelts);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const sync = () => setCompareItems(getCompareList());
    window.addEventListener('compare-updated', sync);
    return () => window.removeEventListener('compare-updated', sync);
  }, []);

  // Fetch Universities via React Query
  const { data: apiResponse, isLoading } = useUniversities({
    country: selectedCountry,
    level: selectedLevel,
    subject: selectedSubject,
    maxTuition: maxTuition ? Number(maxTuition) : undefined,
    maxIelts: maxIelts ? Number(maxIelts) : undefined,
    noAppFee: noAppFee ? 'true' : undefined,
    hasScholarship: hasScholarship ? 'true' : undefined,
    postStudyWork: postStudyWork ? 'true' : undefined,
    search: searchQuery,
    page,
    limit: 6,
  });

  const universities = apiResponse?.data || [];
  const pagination = apiResponse?.pagination || { page: 1, pages: 1, total: 0 };

  const handleSmartSearch = async (e) => {
    e.preventDefault();
    if (!smartQuery.trim()) return;
    setSmartLoading(true);
    try {
      const res = await axiosClient.post('/universities/smart-filter', { query: smartQuery });
      const f = res.data.data || {};
      if (f.country) setSelectedCountry(f.country);
      if (f.level) setSelectedLevel(f.level);
      if (f.subject) setSelectedSubject(f.subject);
      if (f.maxTuition) setMaxTuition(f.maxTuition);
      if (f.maxIelts) setMaxIelts(f.maxIelts);
      if (f.noAppFee === 'true') setNoAppFee(true);
      if (f.hasScholarship === 'true') setHasScholarship(true);
      if (f.postStudyWork === 'true') setPostStudyWork(true);
      setPage(1);
    } finally {
      setSmartLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSelectedCountry('');
    setSelectedLevel('');
    setSelectedSubject('');
    setMaxTuition('');
    setMaxIelts('');
    setNoAppFee(false);
    setHasScholarship(false);
    setPostStudyWork(false);
    setSearchQuery('');
    setSmartQuery('');
    setPage(1);
    setMobileFilterOpen(false);
  };

  const hasActiveFilters = Boolean(
    selectedCountry || selectedLevel || selectedSubject || maxTuition || maxIelts || noAppFee || hasScholarship || postStudyWork || searchQuery
  );

  const selClass =
    'h-10 bg-paper-warm border border-ink/20 rounded-[8px] px-3 text-[12.5px] font-semibold text-ink outline-none focus:border-ink cursor-pointer w-full';

  const toggleChipClass = (on) =>
    `h-9 px-3.5 rounded-full border font-mono text-[10px] tracking-[0.12em] uppercase font-semibold transition-all cursor-pointer ${
      on ? 'bg-ink text-amber border-ink shadow-hard' : 'border-ink/30 text-ink-soft hover:border-ink hover:text-ink bg-paper'
    }`;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-[1240px] mx-auto px-5 pt-10 pb-28">
        {/* Agent Student Context Banner */}
        {forStudentId && (
          <div className="mb-6 bg-amber-pale border-2 border-ink rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-3 shadow-hard">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-soft">
                Agent Application Mode · Routed to Super Admin
              </p>
              <p className="font-display font-semibold text-[1.15rem] text-ink">
                Applying on behalf of: <span className="text-brand-primary">{forStudentName || 'Student Lead'}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={ROUTES.AGENT_STUDENT_DETAIL(forStudentId)}
                className="h-9 px-3 rounded-[8px] border border-ink bg-paper text-ink font-mono text-[11px] font-semibold inline-flex items-center hover:bg-paper-deep"
              >
                ← Back to Student
              </Link>
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('forStudentId');
                  next.delete('forStudentName');
                  setSearchParams(next);
                }}
                className="h-9 px-3 rounded-[8px] bg-ink text-paper font-mono text-[11px] font-semibold cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Breadcrumb & Editorial Header */}
        <Reveal className="mb-8">
          <p className="font-mono text-[10.5px] tracking-[0.24em] uppercase text-ink-faint flex items-center gap-2">
            <Link to={ROUTES.HOME} className="hover:text-brand-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-brand-primary">Find universities</span>
          </p>
          <div className="flex flex-wrap items-end justify-between gap-5 mt-3">
            <h1 className="font-display font-semibold text-[clamp(2.1rem,4.4vw,3.2rem)] leading-[1.05] tracking-tight text-ink">
              Explore partner <em className="italic text-brand-primary">universities.</em>
            </h1>
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-ink-faint max-w-[280px] md:text-right leading-relaxed">
              Verified study-abroad options with transparent tuition &amp; requirements
            </p>
          </div>
        </Reveal>

        {/* Flight Filters Ticket Card */}
        <div className="bg-paper border border-ink rounded-[14px] shadow-ticket p-4 sm:p-5 space-y-4 mb-8">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <MonoTag className="text-brand-primary">Flight filters</MonoTag>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10.5px] text-ink-faint uppercase">
                {pagination.total} RESULTS BOARDING
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-stampred hover:underline font-semibold cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <DepartureButton
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMobileFilterOpen(true)}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </DepartureButton>
            </div>
          </div>

          {/* Destination Quick Pills */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCountry('');
                setPage(1);
              }}
              className={`h-9 px-3.5 rounded-full border text-[12px] font-bold transition-all cursor-pointer ${
                selectedCountry === ''
                  ? 'bg-brand-primary text-paper border-brand-primary'
                  : 'border-ink/25 text-ink-soft hover:border-ink hover:text-ink'
              }`}
            >
              All · 75
            </button>
            {DESTINATIONS.map((d) => {
              const info = COUNTRY_CODES[d] || { flag: '🌍' };
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedCountry(d);
                    setPage(1);
                  }}
                  className={`h-9 px-3.5 rounded-full border text-[12px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedCountry === d
                      ? 'bg-brand-primary text-paper border-brand-primary'
                      : 'border-ink/25 text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  <span>{info.flag}</span>
                  {d}
                </button>
              );
            })}
          </div>

          {/* Smart Search & Keyword Search */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="text"
                placeholder="Search by university, course name, city, or country..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                aria-label="Search universities"
                className="w-full h-10 pl-10 pr-3 bg-paper-warm border border-ink/20 rounded-[8px] text-[12.5px] font-semibold text-ink outline-none focus:border-ink placeholder:text-ink-faint"
              />
            </div>

            <form onSubmit={handleSmartSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Sparkles className="w-4 h-4 text-amber-deep absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={smartQuery}
                  onChange={(e) => setSmartQuery(e.target.value)}
                  placeholder='AI Smart Filter: "Master in CS in Malaysia under 8 lac"'
                  className="w-full h-10 pl-10 pr-3 bg-paper-warm border border-ink/20 rounded-[8px] text-[12.5px] font-semibold text-ink outline-none focus:border-ink placeholder:text-ink-faint"
                />
              </div>
              <DepartureButton type="submit" variant="ink" size="sm" disabled={smartLoading} className="h-10 shrink-0">
                {smartLoading ? 'Matching…' : 'AI Match'}
              </DepartureButton>
            </form>
          </div>

          {/* Core Dropdowns + Tuition Filter Bar */}
          <div className="hidden md:grid grid-cols-4 gap-3 items-end">
            <div>
              <label className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint block mb-1.5">
                Degree level
              </label>
              <select
                className={selClass}
                value={selectedLevel}
                onChange={(e) => {
                  setSelectedLevel(e.target.value);
                  setPage(1);
                }}
                aria-label="Degree level"
              >
                <option value="">Any degree</option>
                <option value="Bachelor">Bachelor</option>
                <option value="Master">Master</option>
                <option value="Diploma">Diploma</option>
                <option value="Foundation">Foundation</option>
              </select>
            </div>

            <div>
              <label className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint block mb-1.5">
                Subject / Field
              </label>
              <select
                className={selClass}
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setPage(1);
                }}
                aria-label="Subject"
              >
                <option value="">Any subject</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint block mb-1.5">
                Max IELTS
              </label>
              <select
                className={selClass}
                value={maxIelts}
                onChange={(e) => {
                  setMaxIelts(e.target.value);
                  setPage(1);
                }}
                aria-label="Max IELTS"
              >
                <option value="">Any IELTS</option>
                <option value="5.5">IELTS ≤ 5.5</option>
                <option value="6.0">IELTS ≤ 6.0</option>
                <option value="6.5">IELTS ≤ 6.5</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="max-tuition-input" className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ink-faint">
                  Max Tuition / yr
                </label>
                <span className="font-mono text-[10px] font-semibold text-brand-primary">
                  {maxTuition === '' ? 'No limit' : formatBDT(Number(maxTuition))}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="max-tuition-input"
                  type="number"
                  min="0"
                  step="10000"
                  placeholder="৳ e.g. 800000"
                  value={maxTuition}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMaxTuition(val === '' ? '' : String(Math.max(0, Number(val))));
                    setPage(1);
                  }}
                  className="w-28 h-10 px-2.5 bg-paper-warm border border-ink/20 rounded-[8px] font-mono text-[12px] font-semibold text-ink outline-none focus:border-ink"
                />
                <input
                  type="range"
                  aria-label="Max tuition slider"
                  min="0"
                  max="5000000"
                  step="50000"
                  value={maxTuition === '' ? 5000000 : Math.min(5000000, Number(maxTuition))}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setMaxTuition(num >= 5000000 ? '' : String(num));
                    setPage(1);
                  }}
                  className="lever flex-1"
                />
              </div>
            </div>
          </div>

          {/* High-Intent Toggle Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              className={toggleChipClass(hasScholarship)}
              onClick={() => {
                setHasScholarship(!hasScholarship);
                setPage(1);
              }}
            >
              ✦ Scholarships
            </button>
            <button
              type="button"
              className={toggleChipClass(noAppFee)}
              onClick={() => {
                setNoAppFee(!noAppFee);
                setPage(1);
              }}
            >
              ৳ No app fee
            </button>
            <button
              type="button"
              className={toggleChipClass(maxIelts === '6.0')}
              onClick={() => {
                setMaxIelts(maxIelts === '6.0' ? '' : '6.0');
                setPage(1);
              }}
            >
              ◎ Low IELTS ≤ 6.0
            </button>
            <button
              type="button"
              className={toggleChipClass(postStudyWork)}
              onClick={() => {
                setPostStudyWork(!postStudyWork);
                setPage(1);
              }}
            >
              ⏳ Post-study work
            </button>
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-paper border border-ink/20 rounded-[14px] overflow-hidden animate-pulse">
                <div className="h-40 bg-paper-deep" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-paper-deep rounded w-3/4" />
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-12 bg-paper-warm rounded" />
                    <div className="h-12 bg-paper-warm rounded" />
                    <div className="h-12 bg-paper-warm rounded" />
                  </div>
                  <div className="h-10 bg-paper-deep rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && universities.length === 0 && (
          <div className="border border-dashed border-ink/30 rounded-[14px] p-14 text-center bg-paper">
            <GraduationCap className="w-12 h-12 text-ink-faint mx-auto mb-3" />
            <p className="font-display font-semibold text-[1.6rem] text-ink">
              No flights on this route — yet.
            </p>
            <p className="text-[13.5px] text-ink-soft mt-2 max-w-md mx-auto">
              Loosen a filter or widen your tuition budget; 75+ universities board across 7 countries.
            </p>
            <div className="mt-5">
              <DepartureButton variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear all filters
              </DepartureButton>
            </div>
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && universities.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {universities.map((uni, i) => {
                const sampleCourse = uni.courses?.[0];
                const meta = COUNTRY_CODES[uni.country] || { code: 'INTL', flag: '🌍' };
                const inCompare = compareItems.some((c) => c._id === uni._id);
                const score = computeCardScore(uni);
                const minTuition = uni.courses?.length
                  ? Math.min(...uni.courses.map((c) => c.tuitionPerYear))
                  : 0;
                const minIelts = sampleCourse?.requirements?.minEnglishScore ?? 6.0;
                const minGpa = sampleCourse?.requirements?.minGpa ?? 2.8;

                return (
                  <Reveal key={uni._id} delay={(i % 3) * 80} className="h-full">
                    <article className="group h-full flex flex-col bg-paper border border-ink rounded-[14px] overflow-hidden shadow-ticket hover:shadow-lift hover:-translate-y-1 transition-all duration-300">
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={getCountryImage(uni.country)}
                          alt={`${uni.name} campus`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                        <span className="absolute top-3 left-3 font-mono font-semibold text-[10px] tracking-[0.2em] text-amber bg-ink/70 backdrop-blur-sm px-2.5 py-1 rounded-[6px] border border-amber/30">
                          {meta.code} · {uni.institutionType || 'PUBLIC'}
                        </span>
                        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-paper/75 truncate">
                              {uni.city} · {uni.country} {meta.flag}
                            </p>
                            <h3 className="font-display font-semibold text-[1.2rem] leading-tight text-paper mt-0.5 line-clamp-2">
                              {uni.name}
                            </h3>
                          </div>
                          <MatchRing score={score} size={50} dark />
                        </div>
                      </div>

                      <div className="p-5 flex flex-col gap-4 flex-1">
                        {sampleCourse && (
                          <p className="text-[12.5px] font-semibold text-ink-soft line-clamp-1">
                            {sampleCourse.name}
                          </p>
                        )}

                        <div className="grid grid-cols-3 gap-2 text-center">
                          {[
                            { l: 'Tuition / yr', v: minTuition ? formatBDT(minTuition) : 'TBA' },
                            { l: 'IELTS', v: `≥ ${Number(minIelts).toFixed(1)}` },
                            { l: 'App fee', v: uni.applicationFeeBDT === 0 ? '৳0' : formatBDT(uni.applicationFeeBDT) },
                          ].map((c) => (
                            <div key={c.l} className="bg-paper-warm border border-ink/15 rounded-[8px] py-2.5 px-1">
                              <p className="font-mono text-[8.5px] tracking-[0.18em] uppercase text-ink-faint">{c.l}</p>
                              <p className="font-mono font-semibold text-[11.5px] text-ink mt-1 truncate px-1">{c.v}</p>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] px-2 py-1 rounded-[5px] border border-brand-primary/30 text-brand-primary bg-brand-primary/5">
                            GPA ≥ {Number(minGpa).toFixed(1)}
                          </span>
                          {uni.postStudyWorkAvailable !== false && (
                            <span className="font-mono text-[10px] px-2 py-1 rounded-[5px] border border-stamp/35 text-stamp bg-stamp/5">
                              Post-Study Work
                            </span>
                          )}
                          {uni.scholarships?.length > 0 && (
                            <Stamp tone="green" rotate={-3} className="!text-[9px] !px-2 !py-1">
                              Scholarship
                            </Stamp>
                          )}
                        </div>

                        <div className="mt-auto flex items-center gap-2 pt-1">
                          <Link
                            to={
                              forStudentId
                                ? `${ROUTES.UNIVERSITY_DETAIL(uni._id)}?forStudentId=${encodeURIComponent(forStudentId)}&forStudentName=${encodeURIComponent(forStudentName)}`
                                : ROUTES.UNIVERSITY_DETAIL(uni._id)
                            }
                            className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 bg-ink text-paper rounded-[8px] font-bold text-[12.5px] hover:bg-brand-primary transition-colors"
                          >
                            {forStudentId ? 'Select University & Degree →' : 'View Profile & Apply →'}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setCompareItems(toggleCompareUni(uni))}
                            aria-pressed={inCompare}
                            title="Add to compare"
                            className={`h-10 px-3 rounded-[8px] border font-mono text-[10px] tracking-[0.1em] uppercase font-semibold transition-all cursor-pointer inline-flex items-center gap-1 ${
                              inCompare
                                ? 'bg-brand-primary text-paper border-brand-primary'
                                : 'border-ink/30 text-ink-soft hover:border-ink hover:text-ink'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            {inCompare ? '✓' : '+'}
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {/* Pagination Bar */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-12">
                <DepartureButton
                  variant="ghost"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Previous
                </DepartureButton>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft px-3">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <DepartureButton
                  variant="ghost"
                  size="sm"
                  disabled={page === pagination.pages}
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                >
                  Next →
                </DepartureButton>
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating Compare Tray */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,720px)]">
          <div className="bg-ink text-paper border border-paper/15 rounded-[12px] shadow-lift px-5 py-3.5 flex items-center gap-4">
            <Barcode className="h-7 w-10 text-amber shrink-0" bars={10} />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-amber">
                Compare tray · {compareItems.length}/4
              </p>
              <p className="text-[12.5px] text-paper/80 truncate mt-0.5">
                {compareItems.map((c) => c.name).join('  ·  ')}
              </p>
            </div>
            <Link
              to={ROUTES.COMPARE}
              className="shrink-0 h-10 px-4 inline-flex items-center gap-2 bg-amber text-ink rounded-[8px] font-bold text-[12.5px] border border-ink hover:-translate-y-0.5 transition-transform"
            >
              Compare →
            </Link>
          </div>
        </div>
      )}

      {/* Mobile Filter Bottom-Sheet Drawer */}
      {mobileFilterOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-ink/60 backdrop-blur-xs">
          <div className="bg-paper border-t border-ink rounded-t-2xl p-6 max-h-[85vh] overflow-y-auto space-y-5 shadow-lift">
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <MonoTag className="text-brand-primary">Filter Search Results</MonoTag>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 text-ink hover:bg-paper-deep rounded-md min-h-[44px] min-w-[44px]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint block mb-1.5">
                Subject / Field of Study
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className={selClass}
              >
                <option value="">All Subjects &amp; Programs</option>
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint block mb-1.5">
                Destination Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className={selClass}
              >
                <option value="">All Destinations</option>
                {DESTINATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint block mb-1.5">
                Degree Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className={selClass}
              >
                <option value="">All Degree Levels</option>
                <option value="Bachelor">Bachelor Degree</option>
                <option value="Master">Master Degree</option>
                <option value="Diploma">Diploma Program</option>
                <option value="Foundation">Foundation</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint">
                  Max Tuition / Year (BDT)
                </label>
                <span className="font-mono text-[11px] font-semibold text-brand-primary">
                  {maxTuition === '' ? 'No limit' : formatBDT(Number(maxTuition))}
                </span>
              </div>
              <input
                type="number"
                min="0"
                step="10000"
                placeholder="Type amount (e.g. 800000)"
                value={maxTuition}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxTuition(val === '' ? '' : String(Math.max(0, Number(val))));
                  setPage(1);
                }}
                className={selClass}
              />
            </div>

            <div className="pt-2 flex gap-3">
              <DepartureButton variant="ghost" size="md" className="flex-1" onClick={handleClearFilters}>
                Clear
              </DepartureButton>
              <DepartureButton variant="ink" size="md" className="flex-1" onClick={() => setMobileFilterOpen(false)}>
                Show Results
              </DepartureButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
