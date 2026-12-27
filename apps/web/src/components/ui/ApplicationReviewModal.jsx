import React, { useState } from 'react';
import {
  X,
  User,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Download,
  Mail,
  Send,
  Sparkles,
  Wallet,
} from 'lucide-react';
import GlassButton from './GlassButton';
import GlassInput from './GlassInput';
import StatusBadge from './StatusBadge';
import MessageThreadBox from './MessageThreadBox';
import { useContactApplicant } from '../../shared/api/useApplications';
import { formatBDT } from '../../shared/utils';

/**
 * Shared Application & Student Eligibility Review Modal
 * Used by both Super Admin (Central Inbox) and University Admissions (University Inbox)
 * to inspect full student academics, check eligibility against course requirements,
 * view documents, and email/message the applicant directly.
 */
export default function ApplicationReviewModal({ application, onClose }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [requestDocs, setRequestDocs] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const contactMutation = useContactApplicant(application?._id);

  if (!application) return null;

  const student = application.student || {};
  const course = application.course || {};
  const reqs = course.requirements || {};
  const latestAcademic = student.academicHistory?.[0];

  // Normalize student GPA to course scale (usually 4.0) for eligibility comparison
  const studentNormalizedGpa =
    latestAcademic?.gpa && latestAcademic?.scale
      ? Number(((latestAcademic.gpa / latestAcademic.scale) * (reqs.gpaScale || 4.0)).toFixed(2))
      : null;
  const gpaMet = studentNormalizedGpa !== null && studentNormalizedGpa >= (reqs.minGpa || 2.5);
  const englishScore = student.englishTest?.score ?? null;
  const englishMet = englishScore !== null && englishScore >= (reqs.minEnglishScore || 6.0);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await contactMutation.mutateAsync({ subject, message, requestDocs });
      setFeedback({ type: 'success', text: 'Email & in-app message sent to the applicant.' });
      setSubject('');
      setMessage('');
      setRequestDocs(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to send inquiry to applicant.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#FCFDFB] rounded-2xl shadow-2xl border border-brand-border overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 bg-brand-primary text-white flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-jakarta font-bold text-brand-accent uppercase tracking-wider">
                Application Review • {application.university?.name}
              </span>
              <StatusBadge status={application.status} />
            </div>
            <h2 className="font-jakarta font-extrabold text-2xl">{student.fullName || 'Applicant'}</h2>
            <p className="font-satoshi text-xs text-white/80 mt-0.5">
              {course.name} ({course.level}) • Intake: {application.intake} • Route: {application.routePath}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close review modal"
            className="p-2 text-white/80 hover:text-white rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 font-satoshi text-sm text-brand-text">
          {/* 1. Eligibility & AI Match Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-brand-bgSubtle border border-brand-border">
              <div className="flex items-center gap-2 text-xs font-jakarta font-bold text-brand-primary uppercase mb-1">
                <Sparkles className="w-4 h-4 text-brand-accent" />
                AI Match Score
              </div>
              <div className="font-jakarta font-extrabold text-2xl text-brand-primary">
                {application.aiMatchScore ?? 0}%
              </div>
            </div>

            <div className={`p-4 rounded-xl border ${gpaMet ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className="flex items-center justify-between text-xs font-jakarta font-bold uppercase mb-1">
                <span>Academic GPA</span>
                {gpaMet ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
              </div>
              <div className="font-jakarta font-bold text-base">
                {studentNormalizedGpa !== null ? `${studentNormalizedGpa} / ${reqs.gpaScale || 4.0}` : 'Not provided'}
              </div>
              <div className="text-xs text-brand-muted">
                Required: {reqs.minGpa ?? 2.5} / {reqs.gpaScale || 4.0}
              </div>
            </div>

            <div className={`p-4 rounded-xl border ${englishMet ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className="flex items-center justify-between text-xs font-jakarta font-bold uppercase mb-1">
                <span>English ({student.englishTest?.type || reqs.englishTest || 'IELTS'})</span>
                {englishMet ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
              </div>
              <div className="font-jakarta font-bold text-base">
                {englishScore !== null ? englishScore : 'Not provided'}
              </div>
              <div className="text-xs text-brand-muted">
                Required: {reqs.minEnglishScore ?? 6.0}
              </div>
            </div>
          </div>

          {/* 2. Student Profile Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl border border-brand-border bg-white space-y-3">
              <h3 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
                <User className="w-4 h-4" />
                Applicant Contact & Background
              </h3>
              <div className="space-y-1.5 text-xs">
                <div><span className="text-brand-muted">Email:</span> <strong>{student.email || '—'}</strong></div>
                <div><span className="text-brand-muted">Phone:</span> <strong>{student.phone || '—'}</strong></div>
                <div><span className="text-brand-muted">Nationality:</span> <strong>{student.nationality || 'Bangladeshi'}</strong></div>
                {student.passportNumber && (
                  <div><span className="text-brand-muted">Passport:</span> <strong>{student.passportNumber}</strong></div>
                )}
              </div>
            </div>

            <div className="p-5 rounded-xl border border-brand-border bg-white space-y-3">
              <h3 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Financial Capacity & Tuition
              </h3>
              <div className="space-y-1.5 text-xs">
                <div><span className="text-brand-muted">Sponsor Type:</span> <strong className="capitalize">{student.financials?.sponsorType || 'Not specified'}</strong></div>
                <div><span className="text-brand-muted">Proof of Funds:</span> <strong className="text-emerald-700">{formatBDT(student.financials?.proofOfFundsAmount || 0)}</strong></div>
                <div><span className="text-brand-muted">Course Tuition / yr:</span> <strong>{formatBDT(course.tuitionPerYear || 0)}</strong></div>
              </div>
            </div>
          </div>

          {/* 3. Academic History */}
          <div className="p-5 rounded-xl border border-brand-border bg-white space-y-3">
            <h3 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              Academic History
            </h3>
            {student.academicHistory?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-brand-primary">
                    <tr>
                      <th className="p-2.5">Level</th>
                      <th className="p-2.5">Institution</th>
                      <th className="p-2.5">GPA / Scale</th>
                      <th className="p-2.5">Graduation Year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {student.academicHistory.map((rec, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-semibold">{rec.level}</td>
                        <td className="p-2.5">{rec.institution || '—'}</td>
                        <td className="p-2.5 font-bold">{rec.gpa} / {rec.scale}</td>
                        <td className="p-2.5">{rec.graduationYear || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-brand-muted">No academic history recorded.</p>
            )}
          </div>

          {/* 4. Uploaded Documents */}
          <div className="p-5 rounded-xl border border-brand-border bg-white space-y-3">
            <h3 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Uploaded Documents ({application.documents?.length || 0})
            </h3>
            {application.documents?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {application.documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-lg border border-brand-border bg-brand-bgSubtle flex items-center justify-between text-xs hover:border-brand-primary"
                  >
                    <span className="font-semibold truncate">{doc.name}</span>
                    <Download className="w-4 h-4 text-brand-primary shrink-0 ml-2" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-brand-muted">No documents uploaded by the applicant yet.</p>
            )}
          </div>

          {/* 5. Email / Request Additional Info + Live Thread */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleSendEmail} className="p-5 rounded-xl border border-brand-border bg-white space-y-4">
              <h3 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Ask Student / Request Info via Email
              </h3>

              {feedback.text && (
                <div
                  className={`p-3 rounded-lg text-xs font-semibold ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <GlassInput
                label="Subject"
                placeholder="e.g. Missing IELTS / Bank Statement Clarification"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label className="font-satoshi font-medium text-sm text-brand-text block">
                  Message to Applicant <span className="text-brand-alert">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Write your question or document request..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 bg-brand-surface border-[1.5px] border-brand-border rounded-md font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-satoshi cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestDocs}
                  onChange={(e) => setRequestDocs(e.target.checked)}
                  className="rounded border-brand-border"
                />
                <span>Also mark application status as <strong>DOCS_REQUESTED</strong></span>
              </label>

              <GlassButton type="submit" variant="primary" size="sm" fullWidth disabled={contactMutation.isPending}>
                <Send className="w-4 h-4 mr-2" />
                {contactMutation.isPending ? 'Sending...' : 'Send Email & Message'}
              </GlassButton>
            </form>

            <MessageThreadBox applicationId={application._id} />
          </div>
        </div>
      </div>
    </div>
  );
}
