import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, User, CheckCircle2, ChevronRight, GraduationCap, FileText } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import VisaInsightPanel from '../../components/ui/VisaInsightPanel';
import StudentProfileWizard from './StudentProfileWizard';
import { useStudentProfile, useVisaPrediction } from '../../shared/api/useStudents';
import { useUniversities } from '../../shared/api/useUniversities';
import { useApplications } from '../../shared/api/useApplications';
import { ROUTES } from '../../lib/routes';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [editingProfile, setEditingProfile] = useState(false);
  const { data: profile, isLoading } = useStudentProfile();
  const { data: applications = [] } = useApplications();
  
  const targetCountry = profile?.preferences?.countries?.[0] || 'Malaysia';
  const { data: visaPrediction } = useVisaPrediction(targetCountry);
  const { data: unisResponse } = useUniversities({ country: targetCountry, limit: 6 });

  const recommendedUnis = unisResponse?.data || [];

  // Calculate full profile completion (matches Agent Lead form requirements)
  const isProfileComplete = Boolean(
    profile?.fullName &&
      profile?.phone &&
      profile?.passportNumber &&
      profile?.presentAddress &&
      profile?.academicHistory?.length > 0 &&
      profile?.englishTest?.score
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <GlassCard className="animate-pulse p-12 text-center">
          <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary flex items-center gap-2.5">
            <GraduationCap className="w-8 h-8 text-brand-accent shrink-0" />
            <span>Welcome, {profile?.fullName || 'Student'}</span>
          </h1>
          <p className="font-satoshi text-brand-muted text-sm mt-1 flex flex-wrap items-center gap-2">
            <span>Student Portal • Bangladesh Applicant Gateway</span>
            {profile?.studentId && (
              <span className="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary font-mono text-xs font-bold">
                ID: {profile.studentId}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to={ROUTES.STUDENT_APPLICATIONS}>
            <GlassButton variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              My Applications ({applications.length})
            </GlassButton>
          </Link>
          <GlassButton
            variant={isProfileComplete ? 'outline' : 'secondary'}
            onClick={() => setEditingProfile(!editingProfile)}
          >
            <User className="w-4 h-4 mr-2" />
            {editingProfile ? 'Close Wizard' : isProfileComplete ? 'Edit Profile' : 'Complete Profile'}
          </GlassButton>
        </div>
      </div>

      {/* Inline Wizard Modal / Container when toggled */}
      {editingProfile && (
        <div className="mb-8 animate-in fade-in">
          <StudentProfileWizard onComplete={() => setEditingProfile(false)} />
        </div>
      )}

      {/* Grid Layout: Profile Summary & Visa Insight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Profile Status */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta font-bold text-lg text-brand-text">Profile Status</h3>
            <span className="text-xs font-jakarta font-semibold text-brand-primary">
              {isProfileComplete ? '100% Ready' : 'Incomplete'}
            </span>
          </div>

          <div className="w-full bg-brand-bgSubtle h-3 rounded-pill overflow-hidden border border-brand-border">
            <div
              className="bg-brand-primary h-full transition-all duration-300"
              style={{ width: isProfileComplete ? '100%' : '40%' }}
            />
          </div>

          <div className="space-y-2 text-xs font-satoshi text-brand-muted">
            <div className="flex items-center gap-2">
              <CheckCircle2 className={`w-4 h-4 ${profile?.academicHistory?.length ? 'text-emerald-600' : 'text-gray-300'}`} />
              <span>Academic History: {profile?.academicHistory?.[0]?.level || 'Not added'}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className={`w-4 h-4 ${profile?.englishTest?.score ? 'text-emerald-600' : 'text-gray-300'}`} />
              <span>English Score: {profile?.englishTest?.type || 'IELTS'} {profile?.englishTest?.score || 'Not added'}</span>
            </div>
          </div>
        </GlassCard>

        {/* Card 2: Visa Prediction Panel */}
        <div className="md:col-span-2">
          <VisaInsightPanel visaPrediction={visaPrediction} />
        </div>

      </div>

      {/* Active Applications Snapshot */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <h2 className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-accent" />
            My Applications ({applications.length})
          </h2>
          <Link to={ROUTES.STUDENT_APPLICATIONS} className="text-xs font-satoshi font-semibold text-brand-primary hover:underline">
            View Pipeline →
          </Link>
        </div>

        {applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Applications Submitted Yet"
            description="Browse partner universities, check your AI match score, and submit your first application."
            action={
              <Link to={ROUTES.UNIVERSITIES}>
                <GlassButton variant="primary" size="sm">
                  Explore Universities
                  <ChevronRight className="w-4 h-4 ml-1" />
                </GlassButton>
              </Link>
            }
            className="py-6"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applications.slice(0, 4).map((app) => (
              <Link
                key={app._id}
                to={ROUTES.STUDENT_APPLICATION_DETAIL(app._id)}
                className="p-4 rounded-xl border border-brand-border bg-brand-bgSubtle/60 hover:border-brand-primary transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-jakarta font-bold text-sm text-brand-text truncate">{app.course?.name || 'Course Application'}</div>
                  <div className="font-satoshi text-xs text-brand-muted truncate">{app.university?.name} • {app.intake}</div>
                </div>
                <StatusBadge status={app.status} />
              </Link>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Recommended Universities Section */}
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="font-jakarta font-extrabold text-2xl text-brand-primary flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-accent" />
            Recommended Universities ({targetCountry})
          </h2>
          <Link to={ROUTES.UNIVERSITIES} className="text-xs font-satoshi font-semibold text-brand-primary hover:underline">
            View All Catalog →
          </Link>
        </div>

        <div className={`grid grid-cols-1 gap-6 ${recommendedUnis.length <= 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {recommendedUnis.map((uni) => (
            <GlassCard key={uni._id} hoverEffect className="p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-3">
                  {uni.country}
                </span>
                <h3 className="font-jakarta font-bold text-lg text-brand-text mb-2 line-clamp-2">
                  {uni.name}
                </h3>
                <p className="font-satoshi text-xs text-brand-muted line-clamp-2 mb-4 leading-relaxed">
                  {uni.description}
                </p>
              </div>

              <GlassButton
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => navigate(ROUTES.UNIVERSITY_DETAIL(uni._id))}
              >
                Check Match & Apply
                <ChevronRight className="w-4 h-4 ml-1" />
              </GlassButton>
            </GlassCard>
          ))}
        </div>
      </div>

    </div>
  );
}
