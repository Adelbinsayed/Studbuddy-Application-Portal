import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, X, Search, GraduationCap, MapPin, ChevronRight, SlidersHorizontal, BookOpen, Sparkles, Scale } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { useUniversities } from '../../shared/api/useUniversities';
import { axiosClient } from '../../lib/axiosClient';
import { formatBDT, DESTINATIONS, SUBJECTS, getCountryImage } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';
import { getCompareList, toggleCompareUni } from './ComparePage';

export default function UniversitySearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = tokenStorage.getUser();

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

  return (
    <div className="min-h-screen bg-[#FCFDFB] pb-16 pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header Banner */}
      <div className="mb-8 text-center md:text-left">
        <h1 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary">
          Explore Partner Universities & Courses
        </h1>
        <p className="font-satoshi text-brand-muted text-sm sm:text-base mt-2">
          Discover verified study abroad destinations for Bangladeshi students with transparent tuition & requirements.
        </p>
      </div>

      {/* Search Bar & Mobile Filter Trigger */}
      <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
        <div className="relative flex-1 w-full">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search by university, course name, city, or country..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full h-[48px] pl-12 pr-4 bg-brand-surface border-[1.5px] border-brand-border rounded-md font-satoshi text-brand-text placeholder:text-brand-muted/60 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 outline-none transition-all"
          />
        </div>
        
        {/* Mobile Filter Drawer Button */}
        <GlassButton
          variant="outline"
          className="md:hidden w-full sm:w-auto flex items-center justify-center gap-2"
          onClick={() => setMobileFilterOpen(true)}
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Filters {hasActiveFilters ? '• Active' : ''}</span>
        </GlassButton>
      </div>

      {/* AI Smart Search & High-Intent Filter Chips */}
      <div className="mb-6 space-y-3">
        <form onSubmit={handleSmartSearch} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-brand-accent absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={smartQuery}
              onChange={(e) => setSmartQuery(e.target.value)}
              placeholder='Smart Search: e.g. "Master in CS in Malaysia under 8 lac with low IELTS"'
              className="w-full h-[44px] pl-10 pr-4 bg-brand-surface border border-brand-border rounded-lg font-satoshi text-xs text-brand-text focus:border-brand-primary outline-none"
            />
          </div>
          <GlassButton type="submit" variant="secondary" size="sm" disabled={smartLoading} className="h-[44px] px-5">
            {smartLoading ? 'Matching...' : 'AI Smart Filter'}
          </GlassButton>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'No Application Fee (৳0)', active: noAppFee, toggle: () => { setNoAppFee(!noAppFee); setPage(1); } },
            { label: 'Scholarships Available', active: hasScholarship, toggle: () => { setHasScholarship(!hasScholarship); setPage(1); } },
            { label: 'Low IELTS (≤ 6.0)', active: maxIelts === '6.0', toggle: () => { setMaxIelts(maxIelts === '6.0' ? '' : '6.0'); setPage(1); } },
            { label: 'Post-Study Work', active: postStudyWork, toggle: () => { setPostStudyWork(!postStudyWork); setPage(1); } },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.toggle}
              className={`px-3.5 py-1.5 rounded-pill font-jakarta font-semibold text-xs border transition-all ${
                chip.active
                  ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                  : 'bg-brand-surface text-brand-text border-brand-border hover:bg-brand-bgSubtle'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: Left Filter Rail (Desktop) + Right Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Left Filter Rail (Desktop) */}
        <aside className="hidden md:block md:col-span-1">
          <GlassCard className="sticky top-28 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <h3 className="font-jakarta font-bold text-lg text-brand-primary flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filter Catalog
              </h3>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-satoshi text-brand-alert hover:underline font-semibold"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Subject / Field of Study Filter */}
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-brand-primary" />
                Subject / Field of Study
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setPage(1);
                }}
                className="w-full h-[44px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs font-medium text-brand-text focus:border-brand-primary outline-none"
              >
                <option value="">All Subjects & Programs</option>
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination Country Filter */}
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase tracking-wider block mb-2">
                Destination Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setPage(1);
                }}
                className="w-full h-[44px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs font-medium text-brand-text focus:border-brand-primary outline-none"
              >
                <option value="">All Destinations</option>
                {DESTINATIONS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            {/* Academic Level Filter */}
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase tracking-wider block mb-2">
                Degree Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => {
                  setSelectedLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full h-[44px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs font-medium text-brand-text focus:border-brand-primary outline-none"
              >
                <option value="">All Degree Levels</option>
                <option value="Bachelor">Bachelor Degree</option>
                <option value="Master">Master Degree</option>
                <option value="Diploma">Diploma Program</option>
                <option value="Foundation">Foundation</option>
              </select>
            </div>

            {/* Max Tuition Filter Bar (Numeric Input + Range Slider) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="max-tuition-input" className="font-satoshi font-semibold text-xs text-brand-text uppercase tracking-wider">
                  Max Tuition / Year (BDT)
                </label>
                {maxTuition !== '' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMaxTuition('');
                      setPage(1);
                    }}
                    className="text-[11px] font-satoshi text-brand-primary hover:underline font-semibold"
                  >
                    Any
                  </button>
                )}
              </div>

              <input
                id="max-tuition-input"
                type="number"
                min="0"
                step="10000"
                placeholder="Type amount (e.g. 10000 or 800000)"
                value={maxTuition}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxTuition(val === '' ? '' : String(Math.max(0, Number(val))));
                  setPage(1);
                }}
                className="w-full h-[42px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs font-semibold text-brand-text focus:border-brand-primary outline-none"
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
                className="w-full accent-brand-primary cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-satoshi text-brand-muted">
                <span>৳0</span>
                <span className="font-semibold text-brand-primary">
                  {maxTuition === '' ? 'No limit' : `Up to ${formatBDT(Number(maxTuition))}`}
                </span>
                <span>৳50L+</span>
              </div>
            </div>
          </GlassCard>
        </aside>

        {/* Right Content Area: Results Grid */}
        {/* Main Results Grid */}
        <section className="md:col-span-3" aria-label="University search results">
          
          {/* Loading Skeletons */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <GlassCard key={i} className="animate-pulse p-6 space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-20 bg-gray-100 rounded" />
                  <div className="h-10 bg-gray-200 rounded" />
                </GlassCard>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && universities.length === 0 && (
            <GlassCard className="text-center py-16 px-6">
              <GraduationCap className="w-16 h-16 text-brand-muted mx-auto mb-4 opacity-50" />
              <h3 className="font-jakarta font-bold text-xl text-brand-text mb-2">
                No Universities Match Your Filter Criteria
              </h3>
              <p className="font-satoshi text-brand-muted text-sm max-w-md mx-auto mb-6">
                Try clearing your subject filter or widening your budget range to see available programs.
              </p>
              <GlassButton variant="secondary" onClick={handleClearFilters}>
                Clear All Filters
              </GlassButton>
            </GlassCard>
          )}

          {/* Results Grid */}
          {!isLoading && universities.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {universities.map((uni) => {
                  const sampleCourse = uni.courses?.[0];
                  return (
                    <GlassCard key={uni._id} hoverEffect className="flex flex-col justify-between p-0 overflow-hidden bg-white">
                      <div>
                        {/* Campus Photo Header */}
                        <div className="relative h-36 overflow-hidden">
                          <img
                            src={getCountryImage(uni.country)}
                            alt={`${uni.name} campus`}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#081E25]/70 via-transparent to-transparent" />
                          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill bg-white/90 text-brand-primary font-jakarta font-bold text-[11px]">
                            <MapPin className="w-3 h-3" />
                            {uni.country} • {uni.city}
                          </span>
                        </div>

                        <div className="p-5 pb-0">
                        {/* Title */}
                        <h3 className="font-jakarta font-bold text-lg text-brand-text leading-snug mb-2 line-clamp-2 min-h-[3rem]">
                          {uni.name}
                        </h3>

                        {/* High-Intent Feature Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {uni.applicationFeeBDT === 0 && (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-jakarta font-bold">
                              No App Fee
                            </span>
                          )}
                          {uni.postStudyWorkAvailable !== false && (
                            <span className="px-2 py-0.5 rounded bg-blue-100 text-brand-primary text-[10px] font-jakarta font-bold">
                              Post-Study Work
                            </span>
                          )}
                          {uni.scholarships?.length > 0 && (
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-jakarta font-bold">
                              Scholarships
                            </span>
                          )}
                        </div>

                        {/* Description */}
                        <p className="font-satoshi text-xs text-brand-muted line-clamp-2 mb-4 leading-relaxed">
                          {uni.description}
                        </p>

                        {/* Course & Tuition Summary */}
                        {sampleCourse && (
                          <div className="bg-brand-bgSubtle p-3 rounded-md mb-4 border border-brand-border space-y-1.5 text-xs font-satoshi">
                            <div className="font-jakarta font-bold text-brand-text line-clamp-1">
                              {sampleCourse.name}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-brand-muted">Tuition from:</span>
                              <span className="font-jakarta font-bold text-brand-primary">
                                {formatBDT(sampleCourse.tuitionPerYear)}/yr
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-brand-muted">Min IELTS:</span>
                              <span className="font-semibold text-brand-text">
                                {sampleCourse.requirements?.minEnglishScore || '6.0'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      </div>

                      {/* Card Footer CTA */}
                      <div className="p-5 pt-3 border-t border-brand-border flex items-center gap-2">
                        <Link to={ROUTES.UNIVERSITY_DETAIL(uni._id)} className="flex-1">
                          <GlassButton variant="primary" size="sm" fullWidth>
                            View Profile & Apply
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </GlassButton>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCompareItems(toggleCompareUni(uni))}
                          className={`px-3 h-[36px] rounded-md border text-xs font-jakarta font-semibold transition-colors ${
                            compareItems.some((c) => c._id === uni._id)
                              ? 'bg-brand-accent text-brand-text border-brand-accent'
                              : 'bg-brand-surface text-brand-muted border-brand-border hover:border-brand-primary'
                          }`}
                          title="Add to compare"
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>

              {/* Pagination Bar */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <GlassButton
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </GlassButton>
                  <span className="font-satoshi text-sm text-brand-muted px-3">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <GlassButton
                    variant="outline"
                    size="sm"
                    disabled={page === pagination.pages}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  >
                    Next
                  </GlassButton>
                </div>
              )}
            </>
          )}

        </section>
      </div>

      {/* Floating Compare Pill */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <Link
            to={ROUTES.COMPARE}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-pill bg-brand-text text-white font-jakarta font-bold text-sm shadow-2xl hover:bg-brand-primary transition-colors"
          >
            <Scale className="w-4 h-4 text-brand-accent" />
            Compare Universities ({compareItems.length}/4)
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Mobile Filter Bottom-Sheet Drawer */}
      {mobileFilterOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FCFDFB] rounded-t-2xl p-6 max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <h3 className="font-jakarta font-bold text-lg text-brand-primary">Filter Search Results</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 text-brand-text hover:bg-brand-bgSubtle rounded-md min-h-[44px] min-w-[44px]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Filter Controls */}
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-2">
                Subject / Field of Study
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-sm text-brand-text"
              >
                <option value="">All Subjects & Programs</option>
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-2">
                Destination Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-sm text-brand-text"
              >
                <option value="">All Destinations</option>
                {DESTINATIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-2">
                Degree Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-sm text-brand-text"
              >
                <option value="">All Degree Levels</option>
                <option value="Bachelor">Bachelor Degree</option>
                <option value="Master">Master Degree</option>
                <option value="Diploma">Diploma Program</option>
              </select>
            </div>

            <div className="pt-4 flex gap-3">
              <GlassButton variant="outline" fullWidth onClick={handleClearFilters}>
                Clear
              </GlassButton>
              <GlassButton variant="primary" fullWidth onClick={() => setMobileFilterOpen(false)}>
                Show Results
              </GlassButton>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
