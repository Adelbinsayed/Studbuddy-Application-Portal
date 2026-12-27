import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  GraduationCap,
  FileText,
  Mail,
  Award,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import {
  useAdminStudentDetail,
  useForwardApplication,
  useSubmitAdminOffer,
} from '../../shared/api/useAdmin';
import { ROUTES } from '../../lib/routes';
import { formatBDT } from '../../shared/utils';

export default function AdminStudentDetailPage() {
  const { id } = useParams();
  const { data, isLoading, isError } = useAdminStudentDetail(id);
  const forwardMutation = useForwardApplication();
  const submitOfferMutation = useSubmitAdminOffer();

  const [offerApp, setOfferApp] = useState(null);
  const [offerUrl, setOfferUrl] = useState('');
  const [scholarshipNote, setScholarshipNote] = useState('');
  const [offerNote, setOfferNote] = useState('');

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <GlassCard className="p-12 animate-pulse text-center">
          <div className="h-6 bg-gray-200 rounded w-1/3 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  if (isError || !data?.student) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <GlassCard className="p-10 space-y-4">
          <h2 className="font-jakarta font-bold text-2xl text-brand-alert">Student Not Found</h2>
          <Link to={ROUTES.ADMIN_DASHBOARD}>
            <GlassButton variant="primary">Back to Admin Dashboard</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const { student, applications = [] } = data;
  const firstEdu = student.academicHistory?.[0] || {};

  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitOfferMutation.mutateAsync({
        id: offerApp._id,
        offerLetterUrl: offerUrl.trim(),
        scholarshipNote: scholarshipNote.trim(),
        note: offerNote.trim() || undefined,
      });
      setOfferApp(null);
      setOfferUrl('');
      setScholarshipNote('');
      setOfferNote('');
      alert('Offer letter submitted and status updated to OFFER_RECEIVED!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit offer letter.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className="inline-flex items-center gap-1.5 text-xs font-jakarta font-bold text-brand-primary hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Super Admin Dashboard
          </Link>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary flex items-center gap-2.5">
            <User className="w-7 h-7 text-brand-accent" />
            {student.fullName}
          </h1>
          <p className="font-satoshi text-sm text-brand-muted mt-0.5 flex flex-wrap items-center gap-2">
            {student.studentId && (
              <span className="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary font-mono text-xs font-bold">
                Student ID: {student.studentId}
              </span>
            )}
            <span>{student.email} • {student.phone || 'No phone'} • Nationality: {student.nationality || 'Bangladeshi'}</span>
          </p>
        </div>

        <Link to={applications[0] ? `${ROUTES.MAILBOX}?appId=${applications[0]._id}` : ROUTES.MAILBOX}>
          <GlassButton variant="secondary">
            <Mail className="w-4 h-4 mr-1.5" />
            Email Student / Agent
          </GlassButton>
        </Link>
      </div>

      {/* Full Student Profile */}
      <GlassCard className="p-6 sm:p-8 space-y-6 font-satoshi text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-brand-bgSubtle p-4 rounded-xl border border-brand-border">
          <div>
            <span className="text-xs text-brand-muted block">Full Name</span>
            <span className="font-jakarta font-bold text-brand-text">{student.fullName}</span>
          </div>
          <div>
            <span className="text-xs text-brand-muted block">Phone</span>
            <span className="font-semibold text-brand-text">{student.phone || '—'}</span>
          </div>
          <div>
            <span className="text-xs text-brand-muted block">Passport No</span>
            <span className="font-semibold text-brand-text">{student.passportNumber || '—'}</span>
          </div>
          <div>
            <span className="text-xs text-brand-muted block">Proof of Funds</span>
            <span className="font-semibold text-brand-text">
              {student.financials?.proofOfFundsAmount ? formatBDT(student.financials.proofOfFundsAmount) : '—'}
            </span>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <span className="text-xs text-brand-muted block">Present Address</span>
            <span className="font-semibold text-brand-text">{student.presentAddress || '—'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-brand-border bg-white space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-jakarta font-bold text-brand-primary uppercase">
              <GraduationCap className="w-4 h-4" /> Academic Record
            </div>
            <div className="font-jakarta font-bold text-base text-brand-text pt-1">
              {firstEdu.level || 'HSC'} — GPA {firstEdu.gpa ?? '—'} / {firstEdu.scale ?? 5}
            </div>
            <div className="text-xs text-brand-muted">
              {firstEdu.institution || firstEdu.board || 'Institution not listed'} ({firstEdu.graduationYear || '—'})
            </div>
          </div>

          <div className="p-4 rounded-xl border border-brand-border bg-white space-y-1">
            <div className="text-xs font-jakarta font-bold text-brand-primary uppercase">
              English Proficiency
            </div>
            <div className="font-jakarta font-bold text-base text-brand-text pt-1">
              {student.englishTest?.type || 'IELTS'} — {student.englishTest?.score ?? '—'}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-brand-border bg-white space-y-1">
            <div className="text-xs font-jakarta font-bold text-brand-primary uppercase">
              Preferences
            </div>
            <div className="font-jakarta font-bold text-base text-brand-text pt-1">
              {student.preferences?.countries?.join(', ') || 'Any'} ({student.preferences?.studyLevel || 'Bachelor'})
            </div>
            <div className="text-xs text-brand-muted">Intake: {student.preferences?.intake || '—'}</div>
          </div>
        </div>
      </GlassCard>

      {/* Applications for this Student */}
      <GlassCard className="p-6 sm:p-8 space-y-4">
        <h2 className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2 border-b border-brand-border pb-4">
          <FileText className="w-5 h-5 text-brand-accent" />
          Applications ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <p className="font-satoshi text-sm text-brand-muted py-6 text-center">
            No applications found for this student.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-satoshi text-sm">
              <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase">
                <tr>
                  <th className="p-3.5">App ID</th>
                  <th className="p-3.5">University &amp; Course</th>
                  <th className="p-3.5">Submitted By</th>
                  <th className="p-3.5">Intake</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-brand-bgSubtle/50">
                    <td className="p-3.5 font-mono text-xs font-bold text-brand-primary">
                      {app.applicationId || app._id?.slice(-6).toUpperCase()}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-brand-text">{app.university?.name}</div>
                      <div className="text-xs text-brand-muted">{app.course?.name}</div>
                      {app.offerLetterUrl && (
                        <a
                          href={app.offerLetterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1 mt-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> View Offer Letter
                        </a>
                      )}
                    </td>
                    <td className="p-3.5 text-xs">
                      {app.submittedByAgent ? (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-brand-primary font-semibold">
                          Agent: {app.submittedByAgent.agencyName}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-brand-text font-semibold">
                          Direct Student
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-xs">{app.intake}</td>
                    <td className="p-3.5"><StatusBadge status={app.status} /></td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        {app.status === 'SUBMITTED' && (
                          <GlassButton
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              await forwardMutation.mutateAsync(app._id);
                              alert('Forwarded to University!');
                            }}
                          >
                            <Send className="w-3.5 h-3.5 mr-1" /> Forward
                          </GlassButton>
                        )}
                        <GlassButton
                          variant="secondary"
                          size="sm"
                          onClick={() => setOfferApp(app)}
                        >
                          <Award className="w-3.5 h-3.5 mr-1" /> Submit Offer Letter
                        </GlassButton>
                        <Link to={`${ROUTES.MAILBOX}?appId=${app._id}`}>
                          <GlassButton variant="primary" size="sm">
                            <Mail className="w-3.5 h-3.5 mr-1" /> Email
                          </GlassButton>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Submit Offer Letter Modal (Non-Partner / Direct & Agent Students) */}
      {offerApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-[#FCFDFB] border border-brand-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border bg-brand-primary text-white">
              <div>
                <h3 className="font-jakarta font-bold text-lg">Submit Offer Letter (Admin)</h3>
                <p className="text-xs text-white/80">
                  {offerApp.university?.name} • {offerApp.course?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOfferApp(null)}
                className="p-2 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleOfferSubmit} className="p-6 space-y-4 font-satoshi text-sm">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">
                  Offer Letter Document URL (PDF / Drive link)
                </label>
                <input
                  required
                  type="url"
                  placeholder="https://drive.google.com/... or https://.../offer-letter.pdf"
                  value={offerUrl}
                  onChange={(e) => setOfferUrl(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">
                  Scholarship / Fee Note (optional)
                </label>
                <input
                  placeholder="e.g. 25% Merit Tuition Waiver"
                  value={scholarshipNote}
                  onChange={(e) => setScholarshipNote(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">
                  Admin Remark (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Note for student / agent regarding deposit or next steps..."
                  value={offerNote}
                  onChange={(e) => setOfferNote(e.target.value)}
                  className="w-full p-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>
              <div className="flex justify-end gap-3">
                <GlassButton type="button" variant="outline" onClick={() => setOfferApp(null)}>
                  Cancel
                </GlassButton>
                <GlassButton type="submit" variant="primary" disabled={submitOfferMutation.isPending}>
                  {submitOfferMutation.isPending ? 'Submitting...' : 'Submit Offer Letter'}
                </GlassButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
