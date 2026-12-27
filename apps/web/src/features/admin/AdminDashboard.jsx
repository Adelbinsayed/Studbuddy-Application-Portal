import React, { useState } from 'react';
import { ShieldCheck, Send, CheckCircle2, UserCheck, DollarSign, History, Filter, Search, Building2, Plus, BookOpen, Eye, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../lib/routes';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ApplicationReviewModal from '../../components/ui/ApplicationReviewModal';
import AddUniversityModal from './AddUniversityModal';
import AddCourseModal from './AddCourseModal';
import { useUniversities } from '../../shared/api/useUniversities';
import {
  useAdminApplications,
  useForwardApplication,
  useForwardToStudent,
  usePendingAccounts,
  useApproveAccount,
  useAdminCommissions,
  useApproveCommission,
  useAuditLogs,
  useAdminAnalytics,
} from '../../shared/api/useAdmin';
import { formatBDT } from '../../shared/utils';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [statusFilter, setStatusFilter] = useState('');
  const [addUniModalOpen, setAddUniModalOpen] = useState(false);
  const [selectedUniForCourse, setSelectedUniForCourse] = useState(null);
  const [reviewApp, setReviewApp] = useState(null);

  const { data: appsResponse, isLoading: appsLoading } = useAdminApplications({ status: statusFilter });
  const { data: pendingAccounts = [], isLoading: accountsLoading } = usePendingAccounts();
  const { data: commissions = [], isLoading: commsLoading } = useAdminCommissions();
  const { data: auditLogs = [], isLoading: logsLoading } = useAuditLogs();
  const { data: analytics } = useAdminAnalytics();
  const { data: unisResponse, refetch: refetchUnis } = useUniversities({ limit: 50 });

  const universities = unisResponse?.data || [];

  const forwardMutation = useForwardApplication();
  const forwardToStudentMutation = useForwardToStudent();
  const approveAccountMutation = useApproveAccount();
  const approveCommMutation = useApproveCommission();

  const applications = appsResponse?.data || [];

  const handleForward = async (appId) => {
    try {
      await forwardMutation.mutateAsync(appId);
      alert('Application verified and forwarded to University Admissions!');
    } catch (err) {
      alert('Failed to forward application.');
    }
  };

  const handleAccountStatus = async (userId, newStatus) => {
    try {
      await approveAccountMutation.mutateAsync({ id: userId, status: newStatus });
    } catch (err) {
      alert('Failed to update account status.');
    }
  };

  const handleCommissionStatus = async (commId, newStatus) => {
    try {
      await approveCommMutation.mutateAsync({ id: commId, status: newStatus });
    } catch (err) {
      alert('Failed to update commission status.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-brand-border pb-6">
        <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary flex items-center gap-2.5">
          <ShieldCheck className="w-8 h-8 text-brand-accent shrink-0" />
          <span>Super Admin Control Center</span>
        </h1>
        <p className="font-satoshi text-brand-muted text-sm mt-1">
          System oversight • {analytics?.totalStudents ?? 0} Students • {analytics?.totalUniversities ?? universities.length} Universities • Central Inbox & Audit Logs
        </p>
        {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>

      {/* Metric Callouts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <GlassCard className="p-5 text-center">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold">Total Applications</div>
          <div className="font-jakarta font-extrabold text-2xl text-brand-primary mt-1">{applications.length}</div>
        </GlassCard>

        <GlassCard className="p-5 text-center">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold">Pending Accounts</div>
          <div className="font-jakarta font-extrabold text-2xl text-amber-600 mt-1">{pendingAccounts.length}</div>
        </GlassCard>

        <GlassCard className="p-5 text-center">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold">Commission Claims</div>
          <div className="font-jakarta font-extrabold text-2xl text-emerald-700 mt-1">{commissions.length}</div>
        </GlassCard>

        <GlassCard className="p-5 text-center">
          <div className="text-xs font-satoshi text-brand-muted uppercase font-bold">Audit Trail Events</div>
          <div className="font-jakarta font-extrabold text-2xl text-brand-text mt-1">{auditLogs.length}</div>
        </GlassCard>
        {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>

      {/* Tabs Header */}
      <div className="flex border-b border-brand-border overflow-x-auto">
        {[
          { id: 'inbox', label: `Central Inbox (${applications.length})`, icon: Send },
          { id: 'universities', label: `Universities & Catalog (${universities.length})`, icon: Building2 },
          { id: 'accounts', label: `Account Approvals (${pendingAccounts.length})`, icon: UserCheck },
          { id: 'commissions', label: `Commission Payouts (${commissions.length})`, icon: DollarSign },
          { id: 'audit', label: `Audit Log (${auditLogs.length})`, icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all whitespace-nowrap min-h-[44px] ${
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
        {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>

      {/* TAB 1: CENTRAL INBOX */}
      {activeTab === 'inbox' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 max-w-xs">
            <Filter className="w-4 h-4 text-brand-muted" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-[40px] px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="">All Statuses</option>
              <option value="SUBMITTED">Submitted (Pending Forwarding)</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="OFFER_RECEIVED">Offer Received</option>
              <option value="ENROLLED">Enrolled</option>
            </select>
            {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {applications.length === 0 ? (
              <EmptyState
                icon={Send}
                title="No Applications in Central Inbox"
                description="Applications submitted by students and agents across all partner universities will appear here for oversight and forwarding."
              />
            ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">University</th>
                    <th className="p-4">Route Path</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Forward Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                      <td className="p-4">
                        <Link
                          to={ROUTES.ADMIN_STUDENT_DETAIL(app.student?._id)}
                          className="font-jakarta font-bold text-brand-primary hover:underline block"
                        >
                          {app.student?.fullName}
                        </Link>
                        <div className="text-xs text-brand-muted">{app.course?.name}</div>
                      </td>
                      <td className="p-4 font-medium text-brand-text">{app.university?.name}</td>
                      <td className="p-4">
                        <span className="inline-block px-2.5 py-1 rounded bg-blue-100 text-brand-primary text-xs font-semibold">
                          {app.routePath}
                        </span>
                      </td>
                      <td className="p-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end flex-wrap">
                          <Link to={ROUTES.ADMIN_STUDENT_DETAIL(app.student?._id)}>
                            <GlassButton variant="outline" size="sm">
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              Student &amp; Offer
                            </GlassButton>
                          </Link>
                          <Link to={`${ROUTES.MAILBOX}?appId=${app._id}`}>
                            <GlassButton variant="outline" size="sm">
                              <Mail className="w-3.5 h-3.5 mr-1" />
                              Email
                            </GlassButton>
                          </Link>
                          {app.status === 'SUBMITTED' ? (
                            <GlassButton
                              variant="secondary"
                              size="sm"
                              onClick={() => handleForward(app._id)}
                            >
                              <Send className="w-3.5 h-3.5 mr-1" />
                              Forward to Uni
                            </GlassButton>
                          ) : app.routePath === 'VIA_ADMIN' && app.status === 'OFFER_RECEIVED' ? (
                            <GlassButton
                              variant="primary"
                              size="sm"
                              onClick={() => forwardToStudentMutation.mutate({ id: app._id })}
                            >
                              <Send className="w-3.5 h-3.5 mr-1" />
                              Forward to Student
                            </GlassButton>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Forwarded
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
            )}
          </GlassCard>
          {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
      )}

      {/* TAB 2: ACCOUNT APPROVALS QUEUE */}
      {activeTab === 'accounts' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {pendingAccounts.length === 0 ? (
            <div className="p-12 text-center font-satoshi text-sm text-brand-muted">
              No pending partner registrations awaiting approval.
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Account / Agency</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Email</th>
                    <th className="p-4 text-right">Approval Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {pendingAccounts.map((user) => (
                    <tr key={user._id} className="hover:bg-brand-bgSubtle/50">
                      <td className="p-4 font-jakarta font-bold text-brand-text">
                        {user.agencyName || user.fullName || 'User Account'}
                      </td>
                      <td className="p-4 uppercase font-bold text-xs text-brand-primary">{user.role}</td>
                      <td className="p-4 text-brand-muted">{user.email}</td>
                      <td className="p-4 text-right space-x-2">
                        <GlassButton
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAccountStatus(user._id, 'active')}
                        >
                          Approve Account
                        </GlassButton>
                        <GlassButton
                          variant="urgent"
                          size="sm"
                          onClick={() => handleAccountStatus(user._id, 'suspended')}
                        >
                          Reject
                        </GlassButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          )}
        </GlassCard>
      )}

      {/* TAB 3: COMMISSION APPROVALS */}
      {activeTab === 'commissions' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {commissions.length === 0 ? (
            <div className="p-12 text-center font-satoshi text-sm text-brand-muted">
              No commission claims pending review.
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Agency</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Claim Status</th>
                    <th className="p-4 text-right">Approve Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {commissions.map((comm) => (
                    <tr key={comm._id} className="hover:bg-brand-bgSubtle/50">
                      <td className="p-4 font-jakarta font-bold text-brand-text">
                        {comm.agent?.agencyName || 'Agency'}
                      </td>
                      <td className="p-4 text-brand-muted">{comm.student?.fullName}</td>
                      <td className="p-4 font-jakarta font-bold text-emerald-700">{formatBDT(comm.amountBDT)}</td>
                      <td className="p-4 font-semibold text-xs text-brand-primary">{comm.claimStatus}</td>
                      <td className="p-4 text-right space-x-2">
                        {comm.status !== 'APPROVED' && (
                          <GlassButton
                            variant="secondary"
                            size="sm"
                            onClick={() => handleCommissionStatus(comm._id, 'APPROVED')}
                          >
                            Approve Payout
                          </GlassButton>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          )}
        </GlassCard>
      )}

      {/* TAB 4: AUDIT LOG TABLE */}
      {activeTab === 'audit' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {auditLogs.length === 0 ? (
            <EmptyState
              icon={History}
              title="No Audit Events Recorded Yet"
              description="Admin actions such as forwarding applications, approving partner accounts, and payout decisions will appear here."
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-satoshi text-xs">
              <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-[11px] text-brand-primary uppercase tracking-wider">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Actor</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Target Entity</th>
                  <th className="p-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-brand-bgSubtle/50">
                    <td className="p-3 text-brand-muted">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="p-3 font-semibold text-brand-text">{log.actor?.fullName || log.actor?.email}</td>
                    <td className="p-3 font-bold text-brand-primary uppercase">{log.action}</td>
                    <td className="p-3 font-medium text-brand-text">{log.targetEntity}</td>
                    <td className="p-3 text-brand-muted">{log.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          )}
        </GlassCard>
      )}

      {/* TAB: UNIVERSITIES & CATALOG */}
      {activeTab === 'universities' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta font-bold text-xl text-brand-primary">Partner Universities Catalog</h3>
            <GlassButton variant="secondary" onClick={() => setAddUniModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add New University
            </GlassButton>
            {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">University Name</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Courses</th>
                    <th className="p-4">Est. Living Cost</th>
                    <th className="p-4">Gateway Route</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {universities.map((uni) => (
                    <tr key={uni._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                      <td className="p-4">
                        <div className="font-jakarta font-bold text-brand-text">{uni.name}</div>
                        <div className="text-xs text-brand-muted line-clamp-1">{uni.description}</div>
                      </td>
                      <td className="p-4 font-medium text-brand-text">{uni.city}, {uni.country}</td>
                      <td className="p-4 font-bold text-brand-primary">{uni.courses?.length || 0} Programs</td>
                      <td className="p-4 text-xs font-semibold text-emerald-700">
                        {formatBDT(uni.livingCostEstimateMonthly)}/mo
                      </td>
                      <td className="p-4">
                        <span className="inline-block px-2.5 py-1 rounded bg-blue-100 text-brand-primary text-xs font-semibold">
                          {uni.routing?.studentSubmissionRoute || 'VIA_ADMIN'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <GlassButton
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedUniForCourse(uni)}
                        >
                          <BookOpen className="w-3.5 h-3.5 mr-1" />
                          Add Course
                        </GlassButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
          </GlassCard>
          {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
      )}

      {/* Add University Modal */}
      {addUniModalOpen && (
        <AddUniversityModal
          onClose={() => setAddUniModalOpen(false)}
          onSuccess={() => {
            setAddUniModalOpen(false);
            refetchUnis();
            alert('New partner university added successfully!');
          }}
        />
      )}

      {/* Add Course Modal */}
      {selectedUniForCourse && (
        <AddCourseModal
          university={selectedUniForCourse}
          onClose={() => setSelectedUniForCourse(null)}
          onSuccess={() => {
            setSelectedUniForCourse(null);
            refetchUnis();
            alert('New course program added successfully!');
          }}
        />
      )}

      {/* Application & Student Review Modal */}
      {reviewApp && (
        <ApplicationReviewModal
          application={reviewApp}
          onClose={() => setReviewApp(null)}
        />
      )}

    </div>
  );
}
