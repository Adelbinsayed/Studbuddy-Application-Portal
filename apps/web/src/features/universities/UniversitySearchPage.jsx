import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, X, Search, GraduationCap, MapPin, ChevronRight, SlidersHorizontal, BookOpen } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { useUniversities } from '../../shared/api/useUniversities';
import { formatBDT, DESTINATIONS, SUBJECTS } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';

export default function UniversitySearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = tokenStorage.getUser();

  // Filters State
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || '');
  const [selectedLevel, setSelectedLevel] = useState('');

  useEffect(() => {
    const paramCountry = searchParams.get('country') || '';
    setSelectedCountry(paramCountry);
    setPage(1);
  }, [searchParams]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [maxTuition, setMaxTuition] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Fetch Universities via React Query
  const { data: apiResponse, isLoading } = useUniversities({
    country: selectedCountry,
    level: selectedLevel,
    subject: selectedSubject,
    maxTuition: maxTuition ? Number(maxTuition) : undefined,
    search: searchQuery,
    page,
    limit: 6,
  });

  const universities = apiResponse?.data || [];
  const pagination = apiResponse?.pagination || { page: 1, pages: 1, total: 0 };

  const handleClearFilters = () => {
    setSelectedCountry('');
    setSelectedLevel('');
    setSelectedSubject('');
    setMaxTuition('');
    setSearchQuery('');
    setPage(1);
    setMobileFilterOpen(false);
  };

  const hasActiveFilters = Boolean(selectedCountry || selectedLevel || selectedSubject || maxTuition || searchQuery);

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

            {/* Max Tuition Filter (BDT) */}
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase tracking-wider block mb-2">
                Max Tuition / Year (BDT)
              </label>
              <select
                value={maxTuition}
                onChange={(e) => {
                  setMaxTuition(e.target.value);
                  setPage(1);
                }}
                className="w-full h-[44px] px-3 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs font-medium text-brand-text focus:border-brand-primary outline-none"
              >
                <option value="">Any Budget</option>
                <option value="500000">Under ৳5 Lac / year</option>
                <option value="1000000">Under ৳10 Lac / year</option>
                <option value="1500000">Under ৳15 Lac / year</option>
                <option value="2000000">Under ৳20 Lac / year</option>
              </select>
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
                    <GlassCard key={uni._id} hoverEffect className="flex flex-col justify-between p-6">
                      <div>
                        {/* Country Badge */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs">
                            <MapPin className="w-3.5 h-3.5" />
                            {uni.country}
                          </span>
                          <span className="text-xs font-satoshi text-brand-muted">{uni.city}</span>
                        </div>

                        {/* Title */}
                        <h3 className="font-jakarta font-bold text-lg text-brand-text leading-snug mb-2 line-clamp-2">
                          {uni.name}
                        </h3>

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

                      {/* Card Footer CTA */}
                      <div className="pt-2 border-t border-brand-border">
                        <GlassButton
                          variant="primary"
                          size="sm"
                          fullWidth
                          onClick={() => navigate(ROUTES.UNIVERSITY_DETAIL(uni._id))}
                        >
                          View Profile & Apply
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </GlassButton>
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
