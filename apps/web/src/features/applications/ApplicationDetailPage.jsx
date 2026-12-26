import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, MapPin, Calendar, Gift, ArrowLeft, Download, ShieldCheck, Clock } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import StatusTimeline from '../../components/ui/StatusTimeline';
import MessageThreadBox from '../../components/ui/MessageThreadBox';
import { useApplication, useRespondToOffer } from '../../shared/api/useApplications';
import { formatBDT } from '../../shared/utils';
import { ROUTES } from '../../lib/routes';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const { data: app, isLoading } = useApplication(id);
  const respondMutation = useRespondToOffer(id);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <GlassCard className="animate-pulse p-12 space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <GlassCard className="p-12">
          <h2 className="font-jakarta font-bold text-2xl text-brand-alert mb-2">Application Not Found</h2>
          <Link to={ROUTES.STUDENT_APPLICATIONS}>
            <GlassButton variant="primary">Back to Applications</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      
      {/* Back Link */}
      <Link to={ROUTES.STUDENT_APPLICATIONS} className="inline-flex items-center gap-2 font-satoshi text-sm text-brand-primary hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to Applications
      </Link>

      {/* Main Header Card */}
      <GlassCard className="p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 font-satoshi text-xs font-semibold text-brand-primary">
                <MapPin className="w-3.5 h-3.5" />
                {app.university?.name} ({app.university?.country})
              </span>
              <span className="text-xs font-satoshi text-brand-muted">• Intake: {app.intake}</span>
            </div>
            <h1 className="font-jakarta font-extrabold text-3xl text-brand-text">
              {app.course?.name}
            </h1>
          </div>

          <StatusBadge status={app.status} />
        </div>

        {/* Live Status Timeline */}
        <div className="py-4">
          <StatusTimeline currentStatus={app.status} />
        </div>
      </GlassCard>

      {/* Offer Letter Banner (if issued) */}
      {app.offerLetter?.fileUrl && (
        <GlassCard className="p-8 bg-gradient-to-r from-emerald-50 to-brand-bgSubtle border-emerald-300 space-y-4">
          <div className="flex items-center gap-3">
            <Gift className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <h3 className="font-jakarta font-extrabold text-xl text-emerald-900">
                Official Offer Letter Issued! 🎉
              </h3>
              <p className="font-satoshi text-xs text-emerald-700">
                Type: {app.offerLetter.type === 'unconditional' ? 'Unconditional Offer' : 'Conditional Offer'}
                {app.offerLetter.scholarshipAmount > 0 && ` • Scholarship: ${formatBDT(app.offerLetter.scholarshipAmount)}`}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <a href={app.offerLetter.fileUrl} target="_blank" rel="noopener noreferrer">
              <GlassButton variant="secondary" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download Offer Letter (PDF)
              </GlassButton>
            </a>

            {app.status === 'OFFER_RECEIVED' && (
              <div className="flex items-center gap-2">
                <GlassButton
                  variant="primary"
                  size="sm"
                  disabled={respondMutation.isPending}
                  onClick={() => respondMutation.mutate({ decision: 'ACCEPTED' })}
                >
                  Accept Offer
                </GlassButton>
                <GlassButton
                  variant="secondary"
                  size="sm"
                  disabled={respondMutation.isPending}
                  onClick={() => respondMutation.mutate({ decision: 'REJECTED' })}
                >
                  Decline
                </GlassButton>
              </div>
            )}
          </div>
        </GlassCard>
      )}

      {/* Uploaded Documents Section */}
      <GlassCard className="p-8 space-y-4">
        <h3 className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Uploaded Application Documents ({app.documents?.length || 0})
        </h3>

        {app.documents?.length === 0 ? (
          <p className="font-satoshi text-sm text-brand-muted">No documents attached to this application yet.</p>
        ) : (
          <div className="space-y-2">
            {app.documents?.map((doc, idx) => (
              <div key={idx} className="p-3 bg-brand-bgSubtle rounded-lg border border-brand-border flex items-center justify-between text-xs font-satoshi">
                <span className="font-medium text-brand-text">{doc.name}</span>
                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-brand-primary font-semibold hover:underline flex items-center gap-1">
                  View <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Audit Log / Status History Timeline */}
      <GlassCard className="p-8 space-y-4">
        <h3 className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Status History Audit Trail
        </h3>

        <div className="space-y-3">
          {app.statusHistory?.map((hist, idx) => (
            <div key={idx} className="p-3.5 bg-brand-bgSubtle rounded-lg border border-brand-border text-xs font-satoshi flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-jakarta font-bold text-brand-text uppercase">{hist.status}</span>
                <p className="text-brand-muted mt-0.5">{hist.note}</p>
              </div>
              <span className="text-brand-muted text-[11px]">
                {new Date(hist.at).toLocaleDateString()} at {new Date(hist.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Threaded Messaging */}
      <MessageThreadBox applicationId={app._id} />

    </div>
  );
}
