import React, { useState } from 'react';
import { X, Upload, CheckCircle2, ChevronRight, FileText, AlertCircle } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { useCreateApplication } from '../../shared/api/useApplications';
import { useStudentProfile } from '../../shared/api/useStudents';
import { useAgentLeads } from '../../shared/api/useAgentPortal';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES } from '../../lib/routes';

export default function ApplyModal({ course, university, defaultStudentId = '', onClose, onSuccess }) {
  const user = tokenStorage.getUser();
  const isAgent = user?.role === 'agent';
  const createApplicationMutation = useCreateApplication();
  const { data: studentProfile } = useStudentProfile();
  const { data: leads = [] } = useAgentLeads();

  const isStudentProfileComplete =
    isAgent ||
    Boolean(
      studentProfile?.fullName &&
        studentProfile?.phone &&
        studentProfile?.passportNumber &&
        studentProfile?.presentAddress &&
        studentProfile?.academicHistory?.length > 0 &&
        studentProfile?.englishTest?.score
    );

  const [intake, setIntake] = useState(course?.intakes?.[0] || 'September 2026');
  const [targetStudentId, setTargetStudentId] = useState(defaultStudentId || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isAgent && !targetStudentId) {
      setError('Please select a student lead to apply on behalf of.');
      return;
    }
    setSubmitting(true);

    try {
      const application = await createApplicationMutation.mutateAsync({
        courseId: course._id,
        intake,
        ...(isAgent ? { targetStudentId } : {}),
      });

      if (onSuccess) onSuccess(application);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application. Please make sure your profile is complete.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border">
        
        {/* Header */}
        <div className="p-6 bg-brand-primary text-brand-surface flex items-center justify-between">
          <div>
            <span className="text-xs font-satoshi text-brand-accent uppercase font-bold tracking-wider">
              Submit Application
            </span>
            <h3 className="font-jakarta font-bold text-xl text-white">
              {course?.name}
            </h3>
            <p className="text-xs text-gray-200 mt-0.5">{university?.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {!isStudentProfileComplete && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs font-satoshi space-y-2">
              <p className="font-jakarta font-bold text-sm">Complete Your Full Student Profile First</p>
              <p>
                Before applying, please fill out your complete personal, passport, address, academic, and IELTS profile in your Student Dashboard.
              </p>
              <a
                href={ROUTES.STUDENT_DASHBOARD}
                className="inline-block font-jakarta font-bold text-brand-primary hover:underline"
              >
                Go to Complete Profile →
              </a>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-md bg-brand-alert/10 border border-brand-alert/30 text-brand-alert text-xs font-satoshi flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isAgent && (
            <div>
              <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-2">
                Select Student Lead *
              </label>
              <select
                value={targetStudentId}
                onChange={(e) => setTargetStudentId(e.target.value)}
                required
                className="w-full h-[48px] px-4 bg-brand-surface border-[1.5px] border-brand-border rounded-md font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none"
              >
                <option value="">Choose a student lead...</option>
                {leads.map((lead) => (
                  <option key={lead._id} value={lead._id}>
                    {lead.fullName} ({lead.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Select Intake */}
          <div>
            <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-2">
              Target Intake Season
            </label>
            <select
              value={intake}
              onChange={(e) => setIntake(e.target.value)}
              className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none"
            >
              {(course?.intakes || ['January 2026', 'September 2026']).map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          {/* Routing Notification */}
          <div className="p-4 bg-brand-bgSubtle rounded-xl border border-brand-border text-xs font-satoshi text-brand-muted space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-brand-primary font-jakarta text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Admin Verified Gateway Routing
            </div>
            <p>
              Your application will be verified by StudyBuddy Admin before reaching university admissions to ensure 100% document compliance.
            </p>
          </div>

          {/* Actions */}
          <div className="pt-4 flex gap-3">
            <GlassButton type="button" variant="outline" fullWidth onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              variant="secondary"
              fullWidth
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Confirm & Apply Online'}
            </GlassButton>
          </div>

        </form>

      </div>
    </div>
  );
}
