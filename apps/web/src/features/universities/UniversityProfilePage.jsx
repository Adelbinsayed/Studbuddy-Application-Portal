import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, BookOpen, GraduationCap, CheckCircle, DollarSign, Calendar, Award, Send } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import MatchScorePanel from '../../components/ui/MatchScorePanel';
import ApplyModal from '../applications/ApplyModal';
import { useUniversity } from '../../shared/api/useUniversities';
import { useMatchScore } from '../../shared/api/useStudents';
import { formatBDT } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';

export default function UniversityProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = tokenStorage.getUser();
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourseForApply, setSelectedCourseForApply] = useState(null);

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

  const handleApplyClick = (course) => {
    if (!user) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (user.role !== 'student') {
      alert('Only registered student accounts can submit direct university applications.');
      return;
    }
    setSelectedCourseForApply(course);
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] pb-24">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 bg-gradient-to-br from-[#FCFDFB] via-[#F4F6F8] to-[#2D2D92]/10 border-b border-brand-border">
        <div className="max-w-6xl mx-auto">
          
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
                <p className="font-satoshi text-brand-muted text-sm sm:text-base max-w-3xl leading-relaxed">
                  {university.description}
                </p>
              </div>

              {/* Quick Summary Pill */}
              <div className="bg-brand-surface p-5 rounded-xl border border-brand-border min-w-[240px] space-y-2">
                <div className="text-xs font-satoshi text-brand-muted uppercase font-semibold">Living Cost Estimate</div>
                <div className="font-jakarta font-extrabold text-2xl text-brand-text">
                  {formatBDT(university.livingCostEstimateMonthly)}<span className="text-xs text-brand-muted font-normal">/mo</span>
                </div>
                <div className="text-xs font-satoshi text-brand-success font-semibold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {university.routing?.studentSubmissionRoute === 'VIA_ADMIN' ? 'Admin Verified Gateway' : 'Direct Gateway'}
                </div>
              </div>
            </div>
          </GlassCard>

        </div>
      </section>

      {/* Logged-In Student Match Score Panel */}
      {user?.role === 'student' && matchResult && (
        <section className="max-w-6xl mx-auto px-4 mb-8">
          <MatchScorePanel matchResult={matchResult} />
        </section>
      )}

      {/* Main Content Area with Navigation Tabs */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Navigation Tabs Header */}
        <div className="flex border-b border-brand-border mb-8 overflow-x-auto">
          {[
            { id: 'courses', label: `Available Courses (${courses.length})`, icon: BookOpen },
            { id: 'overview', label: 'Overview', icon: GraduationCap },
            { id: 'requirements', label: 'Entry Requirements', icon: CheckCircle },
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

      </section>

      {/* Apply Online Modal */}
      {selectedCourseForApply && (
        <ApplyModal
          course={selectedCourseForApply}
          university={university}
          onClose={() => setSelectedCourseForApply(null)}
          onSuccess={() => {
            setSelectedCourseForApply(null);
            alert('🎉 Application submitted successfully! Redirecting to your Applications pipeline...');
            navigate(ROUTES.STUDENT_APPLICATIONS);
          }}
        />
      )}

      {/* Sticky Mobile Apply CTA Bar */}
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

    </div>
  );
}
