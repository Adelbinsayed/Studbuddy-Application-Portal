import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MapPin, Upload, ExternalLink, Calendar, Plus } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import StatusTimeline from '../../components/ui/StatusTimeline';
import { useApplications, useUploadDocument } from '../../shared/api/useApplications';
import { formatBDT } from '../../shared/utils';
import { ROUTES } from '../../lib/routes';

export default function StudentApplicationsPage() {
  const { data: applications = [], isLoading } = useApplications();
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const uploadDocMutation = useUploadDocument(selectedAppId);

  const handleFileChange = async (e, appId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedAppId(appId);
    setUploading(true);

    try {
      await uploadDocMutation.mutateAsync({ file, documentName: file.name });
    } catch (err) {
      alert('Failed to upload document. Please ensure it is a PDF/PNG/JPG/DOCX under 10MB.');
    } finally {
      setUploading(false);
      setSelectedAppId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary">
            My Applications Pipeline
          </h1>
          <p className="font-satoshi text-brand-muted text-sm mt-1">
            Track live status, uploaded documents, and offer letter updates
          </p>
        </div>

        <Link to={ROUTES.UNIVERSITIES}>
          <GlassButton variant="secondary">
            <Plus className="w-4 h-4 mr-2" />
            Apply for New Course
          </GlassButton>
        </Link>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <GlassCard key={i} className="animate-pulse p-8 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-16 bg-gray-100 rounded" />
            </GlassCard>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && applications.length === 0 && (
        <GlassCard className="p-16 text-center space-y-4">
          <FileText className="w-16 h-16 text-brand-muted mx-auto opacity-40" />
          <h3 className="font-jakarta font-bold text-xl text-brand-text">
            No Applications Submitted Yet
          </h3>
          <p className="font-satoshi text-brand-muted text-sm max-w-md mx-auto">
            Find partner universities abroad and submit your application online without visiting any physical office.
          </p>
          <div className="pt-2">
            <Link to={ROUTES.UNIVERSITIES}>
              <GlassButton variant="secondary">
                Explore Universities & Apply
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      )}

      {/* Applications List */}
      {!isLoading && applications.length > 0 && (
        <div className="space-y-6">
          {applications.map((app) => (
            <GlassCard key={app._id} className="p-6 sm:p-8 space-y-6">
              
              {/* Top Row: Info & Status Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 font-satoshi text-xs font-semibold text-brand-primary">
                      <MapPin className="w-3.5 h-3.5" />
                      {app.university?.name} ({app.university?.country})
                    </span>
                    <span className="text-xs font-satoshi text-brand-muted">• Intake: {app.intake}</span>
                  </div>
                  <h3 className="font-jakarta font-bold text-xl text-brand-text">
                    {app.course?.name}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={app.status} />
                  <Link to={ROUTES.STUDENT_APPLICATION_DETAIL(app._id)}>
                    <GlassButton variant="outline" size="sm">
                      Details
                      <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                    </GlassButton>
                  </Link>
                </div>
              </div>

              {/* Middle Row: Status Timeline Component */}
              <div className="py-2">
                <StatusTimeline currentStatus={app.status} />
              </div>

              {/* Bottom Row: Documents Summary & Upload Trigger */}
              <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-satoshi">
                <div className="flex items-center gap-4 text-brand-muted">
                  <span>Uploaded Docs: <strong className="text-brand-text">{app.documents?.length || 0}</strong></span>
                  {app.offerLetter?.fileUrl && (
                    <span className="font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      🎉 Offer Letter Ready
                    </span>
                  )}
                </div>

                {/* Upload Button Trigger */}
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-brand-bgSubtle border border-brand-border text-brand-primary font-jakarta font-semibold text-xs hover:bg-brand-primary/10 transition-colors">
                    <Upload className="w-4 h-4" />
                    {uploading && selectedAppId === app._id ? 'Uploading...' : 'Upload Document'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.docx"
                    className="hidden"
                    onChange={(e) => handleFileChange(e, app._id)}
                  />
                </label>
              </div>

            </GlassCard>
          ))}
        </div>
      )}

    </div>
  );
}
