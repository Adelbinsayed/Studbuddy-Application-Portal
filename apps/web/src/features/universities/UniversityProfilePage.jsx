import React, { useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  BookOpen,
  GraduationCap,
  CheckCircle,
  DollarSign,
  Calendar,
  Award,
  Send,
  ShieldCheck,
  Clock,
  ExternalLink,
  Scale,
  Calculator,
  AlertTriangle,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import MatchScorePanel from '../../components/ui/MatchScorePanel';
import ApplyModal from '../applications/ApplyModal';
import { useUniversity } from '../../shared/api/useUniversities';
import { useMatchScore } from '../../shared/api/useStudents';
import { formatBDT, getCountryImage } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';
import { toggleCompareUni } from './ComparePage';

export default function UniversityProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const forStudentId = searchParams.get('forStudentId') || '';
  const forStudentName = searchParams.get('forStudentName') || '';
  const user = tokenStorage.getUser();
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);
  const [checkGpa, setCheckGpa] = useState('4.5');
  const [checkScale, setCheckScale] = useState('5.0');
  const [checkIelts, setCheckIelts] = useState('6.0');
  const [scholarshipDiscountPct, setScholarshipDiscountPct] = useState(20);

  const { data: university, isLoading, isError } = useUniversity(id);
  const sampleCourseId = university?.courses?.[0]?._id;
  const { data: matchResult } = useMatchScore(user?.role === 'student' ? sampleCourseId : null);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <GlassCard className="animate-pulse p-12 max-w-2xl mx-auto space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto" />
          <div className="h-32 bg-gray-100 rounded" />
        </GlassCard>
      </div>
    );
  }

  if (isError || !university) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <GlassCard className="p-12">
          <h2 className="font-jakarta font-bold text-2xl text-brand-alert mb-2">University Not Found</h2>
          <p className="font-satoshi text-brand-muted mb-6">The requested university profile is unavailable or inactive.</p>
          <GlassButton variant="primary" onClick={() => navigate(ROUTES.UNIVERSITIES)}>
            Back to Search
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  const courses = university.courses || [];
  const firstCourse = courses[0] || {};
  const firstReqs = firstCourse.requirements || {};
  const normGpa = Number(checkScale) > 0 ? Number(((Number(checkGpa) / Number(checkScale)) * (firstReqs.gpaScale || 4.0)).toFixed(2)) : 0;
  const gpaMet = normGpa >= (firstReqs.minGpa || 2.8);
  const ieltsMet = Number(checkIelts) >= (firstReqs.minEnglishScore || 6.0);
  const annualTuition = firstCourse.tuitionPerYear || 0;
  const annualLiving = (university.livingCostEstimateMonthly || 0) * 12;
  const netAnnualCost = Math.max(0, Math.round(annualTuition * (1 - scholarshipDiscountPct / 100) + annualLiving));

  const handleApplyClick = (course) => {
    if (!course) return;
    if (!user) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (!['student', 'agent'].includes(user.role)) {
      alert('Only student or partner agent accounts can submit university applications.');
      return;
    }
    setSelectedCourseForApply(course);
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] pb-24">
      
      {/* Hero Section with Atmospheric Campus Backdrop */}
      <section className="relative pt-12 pb-20 px-4 overflow-hidden border-b border-brand-border">
        <img
          src={getCountryImage(university.country)}
          alt={`${university.name} campus`}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#081E25]/85 via-[#2D2D92]/75 to-[#081E25]/90" />
        <div className="max-w-6xl mx-auto relative z-10">
          
          <GlassCard className="p-8 sm:p-10 border-brand-primary/20 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-3">
                  <MapPin className="w-4 h-4" />
                  {university.city}, {university.country}
                </div>
                <h1 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary mb-3">
                  {university.name}
                </h1>
                <p className="font-satoshi text-brand-muted text-sm sm:text-base max-w-3xl leading-relaxed mb-4">
                  {university.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs font-satoshi">
                  <span className="px-2.5 py-1 rounded bg-brand-bgSubtle border border-brand-border font-semibold">
                    {university.institutionType || 'Public'} University
                  </span>
                  <span className="px-2.5 py-1 rounded bg-brand-bgSubtle border border-brand-border">
                    Acceptance: <strong>{university.acceptanceRate ?? 65}%</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-brand-bgSubtle border border-brand-border">
                    App Fee: <strong>{university.applicationFeeBDT === 0 ? 'Free (৳0)' : formatBDT(university.applicationFeeBDT)}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-brand-bgSubtle border border-brand-border inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brand-primary" />
                    Avg Decision: <strong>~{university.avgProcessingDays ?? 14} days</strong>
                  </span>
                  {university.officialWebsite && (
                    <a
                      href={university.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded bg-brand-primary/10 text-brand-primary font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      Official Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      toggleCompareUni(university);
                      navigate(ROUTES.COMPARE);
                    }}
                    className="px-2.5 py-1 rounded bg-brand-accent/20 text-brand-text font-semibold inline-flex items-center gap-1 hover:bg-brand-accent/35"
                  >
                    <Scale className="w-3.5 h-3.5" /> Compare
                  </button>
                </div>
              </div>

              {/* Quick Summary Pill */}
              <div className="bg-brand-surface p-5 rounded-xl border border-brand-border min-w-[240px] space-y-2">
                <div className="text-xs font-satoshi text-brand-muted uppercase font-semibold">Living Cost Estimate</div>
                <div className="font-jakarta font-extrabold text-2xl text-brand-text">
                  {formatBDT(university.livingCostEstimateMonthly)}<span className="text-xs text-brand-muted font-normal">/mo</span>
                </div>
                <div className="text-xs font-satoshi text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {university.routing?.studentSubmissionRoute === 'VIA_ADMIN' ? 'Admin Verified Gateway' : 'Direct Gateway'}
                </div>
                <div className="text-[11px] font-satoshi text-brand-muted flex items-center gap-1 pt-1 border-t border-brand-border">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
                  Verified {university.verifiedAt ? new Date(university.verifiedAt).toLocaleDateString() : 'Dec 2026'} ({university.academicCycle || '2026-2027'})
                </div>
              </div>
            </div>
          </GlassCard>

        </div>
      </section>

      {/* Logged-In Agent Student Context Banner */}
      {user?.role === 'agent' && forStudentId && (
        <section className="max-w-6xl mx-auto px-4 pt-6">
          <div className="p-4 rounded-xl bg-amber-100 border border-amber-400 flex flex-wrap items-center justify-between gap-3">
            <div className="font-satoshi text-sm text-brand-text">
              Applying on behalf of <strong>{forStudentName || 'Student Lead'}</strong> — select a degree course below to submit to Super Admin.
            </div>
            <Link
              to={ROUTES.AGENT_STUDENT_DETAIL(forStudentId)}
              className="text-xs font-jakarta font-bold text-brand-primary hover:underline"
            >
              ← Back to Student Profile
            </Link>
          </div>
        </section>
      )}

      {/* Logged-In Student Match Score Panel */}
      {user?.role === 'student' && matchResult && (
        <section className="max-w-6xl mx-auto px-4 mb-8">
          <MatchScorePanel matchResult={matchResult} />
        </section>
      )}

      {/* Main Content Area with Navigation Tabs + Right Eligibility & Cost Sidebar */}
      <section className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
        {/* Navigation Tabs Header */}
        <div className="flex border-b border-brand-border mb-8 overflow-x-auto">
          {[
            { id: 'courses', label: `Courses (${courses.length})`, icon: BookOpen },
            { id: 'scholarships', label: `Scholarships (${university.scholarships?.length || 0})`, icon: Award },
            { id: 'deadlines', label: 'Intakes & Deadlines', icon: Calendar },
            { id: 'overview', label: 'Overview', icon: GraduationCap },
            { id: 'requirements', label: 'Requirements', icon: CheckCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-6 font-jakarta font-semibold text-sm border-b-2 transition-all whitespace-nowrap min-h-[44px] ${
                  activeTab === tab.id
                    ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
                    : 'border-transparent text-brand-muted hover:text-brand-text'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Available Courses */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            {courses.length === 0 ? (
              <GlassCard className="text-center py-12">
                <p className="font-satoshi text-brand-muted text-sm">No courses currently listed for this university.</p>
              </GlassCard>
            ) : (
              courses.map((course) => (
                <GlassCard key={course._id} className="p-6 sm:p-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs">
                          {course.level}
                        </span>
                        <span className="text-xs font-satoshi text-brand-muted">
                          Duration: {course.durationMonths} Months
                        </span>
                      </div>
                      <h3 className="font-jakarta font-bold text-xl text-brand-text mb-3">
                        {course.name}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-xs font-satoshi text-brand-muted">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-brand-primary" />
                          <span>Tuition: <strong className="text-brand-text font-jakarta">{formatBDT(course.tuitionPerYear)}/year</strong></span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-brand-primary" />
                          <span>Intakes: <strong className="text-brand-text">{course.intakes?.join(', ') || 'Jan, Sep'}</strong></span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="w-4 h-4 text-brand-primary" />
                          <span>IELTS: <strong className="text-brand-text">{course.requirements?.minEnglishScore || '6.0'}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 min-w-[200px]">
                      <GlassButton
                        variant={user ? 'secondary' : 'primary'}
                        fullWidth
                        onClick={() => handleApplyClick(course)}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        {user ? 'Apply for Course' : 'Log In to Apply'}
                      </GlassButton>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Overview */}
        {activeTab === 'overview' && (
          <GlassCard className="p-8 space-y-6">
            <h3 className="font-jakarta font-bold text-xl text-brand-primary">About {university.name}</h3>
            <p className="font-satoshi text-brand-text text-base leading-relaxed">
              {university.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-brand-border">
              <div>
                <span className="text-xs font-satoshi text-brand-muted uppercase block">City & Country</span>
                <span className="font-jakarta font-semibold text-brand-text">{university.city}, {university.country}</span>
              </div>
              <div>
                <span className="text-xs font-satoshi text-brand-muted uppercase block">Monthly Living Cost</span>
                <span className="font-jakarta font-semibold text-brand-text">{formatBDT(university.livingCostEstimateMonthly)}</span>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Tab 3: Entry Requirements */}
        {activeTab === 'requirements' && (
          <GlassCard className="p-8 space-y-6">
            <h3 className="font-jakarta font-bold text-xl text-brand-primary">Standard Eligibility Baseline</h3>
            <ul className="space-y-3 font-satoshi text-sm text-brand-text">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                <span>Academic Record: HSC / A-Level / Bachelor's degree from recognized board or university in Bangladesh.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                <span>Minimum GPA: Usually 2.50 to 3.00 on a 4.0/5.0 scale depending on degree level.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                <span>English Language: IELTS Academic minimum 6.0 overall (no band less than 5.5) or equivalent TOEFL/PTE.</span>
              </li>
            </ul>
          </GlassCard>
        )}

        {/* Tab 4: Scholarships */}
        {activeTab === 'scholarships' && (
          <div className="space-y-4">
            {university.scholarships?.length ? (
              university.scholarships.map((s, idx) => (
                <GlassCard key={idx} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-jakarta font-bold text-lg text-brand-primary">{s.name}</h3>
                      {s.automaticConsideration && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Automatic Consideration
                        </span>
                      )}
                    </div>
                    <p className="font-satoshi text-xs text-brand-muted">
                      Level: {s.level} • Deadline: {s.deadline}
                    </p>
                  </div>
                  <div className="font-jakarta font-extrabold text-lg text-emerald-700 shrink-0">
                    {s.amountRange}
                  </div>
                </GlassCard>
              ))
            ) : (
              <GlassCard className="p-8 text-center text-sm text-brand-muted font-satoshi">
                Merit scholarships are evaluated during admissions review.
              </GlassCard>
            )}
          </div>
        )}

        {/* Tab 5: Intakes & Deadlines */}
        {activeTab === 'deadlines' && (
          <GlassCard className="p-0 overflow-hidden">
            <table className="w-full text-left font-satoshi text-sm">
              <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase">
                <tr>
                  <th className="p-4">Intake</th>
                  <th className="p-4">Level</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {(university.deadlines?.length
                  ? university.deadlines
                  : [{ intake: 'September 2026', level: 'Bachelor & Master', type: 'Rolling', status: 'Open', date: '15 July 2026' }]
                ).map((d, idx) => (
                  <tr key={idx}>
                    <td className="p-4 font-bold text-brand-text">{d.intake}</td>
                    <td className="p-4 text-brand-muted">{d.level}</td>
                    <td className="p-4">{d.type}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">{d.status}</span>
                    </td>
                    <td className="p-4 font-semibold">{d.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        )}

        </div>

        {/* Right Sidebar: Instant Eligibility Checker + Net Cost Calculator */}
        <aside className="space-y-6">
          <GlassCard className="p-6 space-y-4 sticky top-24">
            <h3 className="font-jakarta font-bold text-lg text-brand-primary flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-brand-accent" />
              Instant Eligibility Checker
            </h3>
            <p className="font-satoshi text-xs text-brand-muted">
              Test your HSC/Bachelor GPA & IELTS against {firstCourse.name || 'program requirements'}:
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs font-satoshi">
              <div>
                <label className="font-semibold block mb-1">Your GPA</label>
                <input
                  type="number"
                  step="0.1"
                  value={checkGpa}
                  onChange={(e) => setCheckGpa(e.target.value)}
                  className="w-full h-10 px-3 rounded border border-brand-border bg-brand-surface"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Scale</label>
                <select
                  value={checkScale}
                  onChange={(e) => setCheckScale(e.target.value)}
                  className="w-full h-10 px-3 rounded border border-brand-border bg-brand-surface"
                >
                  <option value="5.0">Out of 5.0 (HSC)</option>
                  <option value="4.0">Out of 4.0 (CGPA)</option>
                </select>
              </div>
            </div>

            <div className="text-xs font-satoshi">
              <label className="font-semibold block mb-1">IELTS Score</label>
              <input
                type="number"
                step="0.5"
                value={checkIelts}
                onChange={(e) => setCheckIelts(e.target.value)}
                className="w-full h-10 px-3 rounded border border-brand-border bg-brand-surface"
              />
            </div>

            <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${gpaMet && ieltsMet ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className="font-jakarta font-bold text-sm flex items-center gap-1.5">
                {gpaMet && ieltsMet ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-900">Strong Match</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-amber-900">Reach / Conditional</span>
                  </>
                )}
              </div>
              <div>GPA ({normGpa}/4.0 vs {firstReqs.minGpa ?? 2.8}): <strong>{gpaMet ? 'Met' : 'Below min'}</strong></div>
              <div>IELTS ({checkIelts} vs {firstReqs.minEnglishScore ?? 6.0}): <strong>{ieltsMet ? 'Met' : 'Below min'}</strong></div>
            </div>

            <div className="pt-4 border-t border-brand-border space-y-3">
              <h4 className="font-jakarta font-bold text-sm text-brand-primary flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-brand-accent" />
                Net Annual Cost Calculator
              </h4>
              <div className="text-xs font-satoshi space-y-1">
                <div className="flex justify-between"><span className="text-brand-muted">Tuition / yr:</span> <strong>{formatBDT(annualTuition)}</strong></div>
                <div className="flex justify-between"><span className="text-brand-muted">Living (12 mo):</span> <strong>{formatBDT(annualLiving)}</strong></div>
                <div className="pt-1">
                  <label className="text-brand-muted flex justify-between mb-1">
                    <span>Est. Scholarship Waiver:</span>
                    <strong className="text-emerald-700">{scholarshipDiscountPct}%</strong>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={scholarshipDiscountPct}
                    onChange={(e) => setScholarshipDiscountPct(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="flex justify-between pt-2 border-t border-brand-border text-sm font-jakarta font-extrabold text-brand-primary">
                  <span>Net Total / yr:</span>
                  <span>{formatBDT(netAnnualCost)}</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </aside>

      </section>

      {/* Apply Online Modal */}
      {selectedCourseForApply && (
        <ApplyModal
          course={selectedCourseForApply}
          university={university}
          defaultStudentId={forStudentId}
          onClose={() => setSelectedCourseForApply(null)}
          onSuccess={() => {
            setSelectedCourseForApply(null);
            if (user?.role === 'agent') {
              alert('🎉 Application submitted to Super Admin gateway!');
              navigate(forStudentId ? ROUTES.AGENT_STUDENT_DETAIL(forStudentId) : ROUTES.AGENT_DASHBOARD);
            } else {
              alert('🎉 Application submitted successfully! Redirecting to your Applications pipeline...');
              navigate(ROUTES.STUDENT_APPLICATIONS);
            }
          }}
        />
      )}

      {/* Sticky Mobile Apply CTA Bar */}
      {courses.length > 0 && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-brand-surface border-t border-brand-border z-40 shadow-lg">
          {user ? (
            <GlassButton
              variant="secondary"
              fullWidth
              onClick={() => handleApplyClick(courses[0])}
            >
              Start Application
            </GlassButton>
          ) : (
            <GlassButton
              variant="secondary"
              fullWidth
              onClick={() => navigate(ROUTES.REGISTER)}
            >
              Register to Apply Online
            </GlassButton>
          )}
        </div>
      )}

    </div>
  );
}
