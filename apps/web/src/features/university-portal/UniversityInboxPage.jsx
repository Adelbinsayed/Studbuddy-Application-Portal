import React, { useState } from 'react';
import { Gift, FileText, CheckCircle2, SlidersHorizontal, ExternalLink, Settings, X, AlertTriangle, Inbox, Eye } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ApplicationReviewModal from '../../components/ui/ApplicationReviewModal';
import GlassInput from '../../components/ui/GlassInput';
import {
  useUniversityInbox,
  useUpdateAppStatus,
  useIssueOfferLetter,
  useUpdateRoutingSettings,
} from '../../shared/api/useUniversityPortal';
import { formatBDT } from '../../shared/utils';

export default function UniversityInboxPage() {
  const { data: applications = [], isLoading } = useUniversityInbox();
  const updateStatusMutation = useUpdateAppStatus();
  const issueOfferMutation = useIssueOfferLetter();
  const updateRoutingMutation = useUpdateRoutingSettings();

  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewApp, setReviewApp] = useState(null);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Offer Letter Form State
  const [offerFileUrl, setOfferFileUrl] = useState('/uploads/sample-offer-letter.pdf');
  const [offerType, setOfferType] = useState('unconditional');
  const [scholarshipAmount, setScholarshipAmount] = useState('50000');

  // Routing Settings State
  const [studentRoute, setStudentRoute] = useState('VIA_ADMIN');
  const [agentRoute, setAgentRoute] = useState('VIA_ADMIN');
  const [routingSuccess, setRoutingSuccess] = useState(false);

  const VALID_UNI_TRANSITIONS = {
    SUBMITTED: ['SUBMITTED', 'UNDER_REVIEW', 'DOCS_REQUESTED', 'REJECTED'],
    UNDER_REVIEW: ['UNDER_REVIEW', 'DOCS_REQUESTED', 'OFFER_RECEIVED', 'REJECTED'],
    DOCS_REQUESTED: ['DOCS_REQUESTED', 'UNDER_REVIEW', 'OFFER_RECEIVED', 'REJECTED'],
    OFFER_RECEIVED: ['OFFER_RECEIVED', 'VISA_STAGE'],
    ACCEPTED: ['ACCEPTED', 'VISA_STAGE', 'ENROLLED'],
    VISA_STAGE: ['VISA_STAGE', 'ENROLLED', 'REJECTED'],
    REJECTED: ['REJECTED'],
    ENROLLED: ['ENROLLED'],
  };

  const STATUS_LABELS = {
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under Review',
    DOCS_REQUESTED: 'Docs Requested',
    OFFER_RECEIVED: 'Offer Received',
    ACCEPTED: 'Accepted (Student)',
    REJECTED: 'Rejected',
    VISA_STAGE: 'Visa Stage',
    ENROLLED: 'Enrolled',
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: appId, status: newStatus });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleIssueOfferSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;

    try {
      await issueOfferMutation.mutateAsync({
        id: selectedApp._id,
        fileUrl: offerFileUrl,
        type: offerType,
        scholarshipAmount: Number(scholarshipAmount) || 0,
      });

      setOfferModalOpen(false);
      setSelectedApp(null);
    } catch (err) {
      alert('Failed to issue offer letter.');
    }
  };

  const handleSaveRoutingSettings = async () => {
    try {
      await updateRoutingMutation.mutateAsync({
        studentSubmissionRoute: studentRoute,
        agentSubmissionRoute: agentRoute,
      });
      setRoutingSuccess(true);
      setTimeout(() => setRoutingSuccess(false), 2000);
      setSettingsModalOpen(false);
    } catch (err) {
      alert('Failed to update routing settings.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
            University Admissions Portal
          </h1>
          <p className="font-satoshi text-brand-muted text-sm mt-1">
            Review routed student applications, issue offer letters & configure routing rules
          </p>
        </div>

        <GlassButton variant="outline" onClick={() => setSettingsModalOpen(true)}>
          <Settings className="w-4 h-4 mr-2" />
          Routing Settings
        </GlassButton>
      </div>

      {/* Admissions Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <GlassCard className="p-5">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider mb-1">
            Total Routed Applications
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-brand-primary">{applications.length}</div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider mb-1">
            Pending Admissions Review
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-amber-600">
            {applications.filter((a) => ['SUBMITTED', 'UNDER_REVIEW', 'DOCS_REQUESTED'].includes(a.status)).length}
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider mb-1">
            Offers Issued
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-emerald-700">
            {applications.filter((a) => ['OFFER_RECEIVED', 'ACCEPTED', 'ENROLLED'].includes(a.status)).length}
          </div>
        </GlassCard>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <GlassCard className="animate-pulse p-12 text-center">
          <div className="h-6 bg-gray-200 rounded w-1/3 mx-auto mb-4" />
          <div className="h-32 bg-gray-100 rounded" />
        </GlassCard>
      )}

      {/* Empty State */}
      {!isLoading && applications.length === 0 && (
        <GlassCard className="p-6">
          <EmptyState
            icon={Inbox}
            title="No Applications Pending Review"
            description="Applications routed directly to your university or forwarded by StudyBuddy Super Admin will appear here."
          />
        </GlassCard>
      )}

      {/* Applications Inbox Table (Desktop Solid Table / Mobile Cards) */}
      {!isLoading && applications.length > 0 && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-satoshi text-sm">
              <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                <tr>
                  <th className="p-4">Student</th>
                  <th className="p-4">Applied Course</th>
                  <th className="p-4">Intake</th>
                  <th className="p-4">Gateway Route</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                    
                    {/* Student Name */}
                    <td className="p-4">
                      <div className="font-jakarta font-bold text-brand-text">
                        {app.student?.fullName || 'Student Applicant'}
                      </div>
                      <div className="text-xs text-brand-muted">
                        {app.applicationId ? `${app.applicationId} • ` : ''}
                        {app.student?.studentId ? `${app.student.studentId} • ` : ''}
                        {app.student?.email}
                      </div>
                    </td>

                    {/* Course */}
                    <td className="p-4">
                      <div className="font-semibold text-brand-text">{app.course?.name}</div>
                      <div className="text-xs text-brand-muted">{formatBDT(app.course?.tuitionPerYear)}/yr</div>
                    </td>

                    {/* Intake */}
                    <td className="p-4 font-medium text-brand-text">{app.intake}</td>

                    {/* Route */}
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-blue-100 text-brand-primary">
                        {app.routePath === 'VIA_ADMIN' ? 'Admin Verified' : 'Direct Gateway'}
                      </span>
                    </td>

                    {/* Status Select */}
                    <td className="p-4">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        className="h-[36px] px-2 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text outline-none focus:border-brand-primary"
                      >
                        {(VALID_UNI_TRANSITIONS[app.status] || [app.status]).map((st) => (
                          <option key={st} value={st}>{STATUS_LABELS[st] || st}</option>
                        ))}
                      </select>
                    </td>

                    {/* Action */}
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <GlassButton
                          variant="outline"
                          size="sm"
                          onClick={() => setReviewApp(app)}
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          Review
                        </GlassButton>
                        <GlassButton
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedApp(app);
                            setOfferModalOpen(true);
                          }}
                        >
                          <Gift className="w-3.5 h-3.5 mr-1" />
                          Issue Offer
                        </GlassButton>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden divide-y divide-brand-border">
            {applications.map((app) => (
              <div key={app._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-jakarta font-bold text-brand-text">{app.student?.fullName}</div>
                  <StatusBadge status={app.status} />
                </div>
                <div className="text-xs text-brand-muted">{app.course?.name} • {app.intake}</div>
                <div className="pt-2 flex items-center justify-between gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    className="h-[44px] px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text flex-1"
                  >
                    {(VALID_UNI_TRANSITIONS[app.status] || [app.status]).map((st) => (
                      <option key={st} value={st}>{STATUS_LABELS[st] || st}</option>
                    ))}
                  </select>

                  <GlassButton
                    variant="outline"
                    size="sm"
                    onClick={() => setReviewApp(app)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    Review
                  </GlassButton>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSelectedApp(app);
                      setOfferModalOpen(true);
                    }}
                  >
                    Issue Offer
                  </GlassButton>
                </div>
              </div>
            ))}
          </div>

        </GlassCard>
      )}

      {/* Issue Offer Letter Modal */}
      {offerModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <div>
                <h3 className="font-jakarta font-bold text-lg text-brand-primary">Issue Official Offer Letter</h3>
                <p className="text-xs font-satoshi text-brand-muted">{selectedApp.student?.fullName} • {selectedApp.course?.name}</p>
              </div>
              <button onClick={() => setOfferModalOpen(false)} className="p-2 min-h-[44px] min-w-[44px]">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleIssueOfferSubmit} className="space-y-4">
              <div>
                <label className="font-satoshi font-medium text-xs uppercase text-brand-text block mb-1">
                  Offer Type
                </label>
                <select
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value)}
                  className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-sm"
                >
                  <option value="unconditional">Unconditional Offer</option>
                  <option value="conditional">Conditional Offer</option>
                </select>
              </div>

              <GlassInput
                label="Scholarship Granted (BDT)"
                type="number"
                placeholder="e.g. 50000 (৳50,000 BDT)"
                value={scholarshipAmount}
                onChange={(e) => setScholarshipAmount(e.target.value)}
                helperText={`Formatted: ${formatBDT(Number(scholarshipAmount))}`}
              />

              <GlassInput
                label="Offer Letter Document PDF URL"
                type="text"
                value={offerFileUrl}
                onChange={(e) => setOfferFileUrl(e.target.value)}
                required
              />

              <div className="pt-4 flex gap-3">
                <GlassButton type="button" variant="outline" fullWidth onClick={() => setOfferModalOpen(false)}>
                  Cancel
                </GlassButton>
                <GlassButton type="submit" variant="secondary" fullWidth disabled={issueOfferMutation.isPending}>
                  {issueOfferMutation.isPending ? 'Issuing...' : 'Issue Offer Letter'}
                </GlassButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Routing Settings Modal */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <h3 className="font-jakarta font-bold text-lg text-brand-primary">University Gateway Settings</h3>
              <button onClick={() => setSettingsModalOpen(false)} className="p-2 min-h-[44px] min-w-[44px]">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-1">
                  Student Submissions Route
                </label>
                <select
                  value={studentRoute}
                  onChange={(e) => setStudentRoute(e.target.value)}
                  className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-sm"
                >
                  <option value="VIA_ADMIN">Via Admin Verification (Recommended)</option>
                  <option value="DIRECT_TO_UNIVERSITY">Direct to University</option>
                </select>
              </div>

              <div>
                <label className="font-satoshi font-semibold text-xs text-brand-text uppercase block mb-1">
                  Agent Submissions Route
                </label>
                <select
                  value={agentRoute}
                  onChange={(e) => setAgentRoute(e.target.value)}
                  className="w-full h-[48px] px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-sm"
                >
                  <option value="VIA_ADMIN">Via Admin Verification (Recommended)</option>
                  <option value="DIRECT_TO_UNIVERSITY">Direct to University</option>
                </select>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 text-xs font-satoshi text-amber-900 rounded flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Changes apply to future incoming submissions. Existing applications preserve their original routePath.</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <GlassButton variant="outline" fullWidth onClick={() => setSettingsModalOpen(false)}>
                Cancel
              </GlassButton>
              <GlassButton variant="primary" fullWidth onClick={handleSaveRoutingSettings}>
                Save Settings
              </GlassButton>
            </div>
          </div>
        </div>
      )}

      {/* Application & Student Eligibility Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
  );
}
