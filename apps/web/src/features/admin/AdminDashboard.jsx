import React, { useState, useMemo } from 'react';
import { ShieldCheck, Send, CheckCircle2, UserCheck, DollarSign, History, Filter, Search, Building2, Plus, BookOpen, Eye, Mail, Users } from 'lucide-react';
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
  useAdminStudents,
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
  const [inboxSearch, setInboxSearch] = useState('');
  const [inboxRouteFilter, setInboxRouteFilter] = useState('');
  const [inboxSort, setInboxSort] = useState('newest');
  const [stuSearch, setStuSearch] = useState('');
  const [stuCountry, setStuCountry] = useState('');
  const [stuLevel, setStuLevel] = useState('');
  const [stuSort, setStuSort] = useState('newest');
  const [addUniModalOpen, setAddUniModalOpen] = useState(false);
  const [selectedUniForCourse, setSelectedUniForCourse] = useState(null);
  const [reviewApp, setReviewApp] = useState(null);

  const { data: appsResponse, isLoading: appsLoading } = useAdminApplications({ status: statusFilter });
  const { data: adminStudents = [] } = useAdminStudents();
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

  const filteredApplications = useMemo(() => {
    const list = applications.filter((app) => {
      const q = inboxSearch.trim().toLowerCase();
      if (
        q &&
        !`${app.applicationId || ''} ${app.student?.studentId || ''} ${app.student?.fullName || ''} ${app.student?.email || ''} ${app.university?.name || ''} ${app.course?.name || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (inboxRouteFilter && app.routePath !== inboxRouteFilter) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (inboxSort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (inboxSort === 'student_az') return (a.student?.fullName || '').localeCompare(b.student?.fullName || '');
      if (inboxSort === 'uni_az') return (a.university?.name || '').localeCompare(b.university?.name || '');
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });
  }, [applications, inboxSearch, inboxRouteFilter, inboxSort]);

  const filteredStudents = useMemo(() => {
    const list = adminStudents.filter((s) => {
      const q = stuSearch.trim().toLowerCase();
      if (
        q &&
        !`${s.studentId || ''} ${s.fullName || ''} ${s.email || ''} ${s.phone || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (stuCountry && !(s.preferences?.countries || []).includes(stuCountry)) return false;
      if (stuLevel && (s.academicHistory?.[0]?.level || '') !== stuLevel) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (stuSort === 'name_az') return (a.fullName || '').localeCompare(b.fullName || '');
      if (stuSort === 'gpa_desc') return (b.academicHistory?.[0]?.gpa || 0) - (a.academicHistory?.[0]?.gpa || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [adminStudents, stuSearch, stuCountry, stuLevel, stuSort]);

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
          { id: 'students', label: `Students (${adminStudents.length})`, icon: Users },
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-brand-border">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search App ID, Student ID, name, email, uni..."
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs text-brand-text outline-none focus:border-brand-primary"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="">All Statuses</option>
              <option value="SUBMITTED">Submitted (Pending Forwarding)</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="OFFER_RECEIVED">Offer Received</option>
              <option value="ENROLLED">Enrolled</option>
            </select>
            <select
              value={inboxRouteFilter}
              onChange={(e) => setInboxRouteFilter(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="">All Route Paths</option>
              <option value="VIA_ADMIN">VIA_ADMIN</option>
              <option value="DIRECT_TO_UNIVERSITY">DIRECT_TO_UNIVERSITY</option>
            </select>
            <select
              value={inboxSort}
              onChange={(e) => setInboxSort(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="student_az">Sort: Student A–Z</option>
              <option value="uni_az">Sort: University A–Z</option>
            </select>
          </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {filteredApplications.length === 0 ? (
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
                  {filteredApplications.map((app) => (
                    <tr key={app._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-1.5 py-0.5 rounded bg-brand-bgSubtle border border-brand-border font-mono text-[10px] font-bold text-brand-text">
                            {app.applicationId || app._id?.slice(-6).toUpperCase()}
                          </span>
                          {app.student?.studentId && (
                            <span className="px-1.5 py-0.5 rounded bg-brand-primary/10 font-mono text-[10px] font-bold text-brand-primary">
                              {app.student.studentId}
                            </span>
                          )}
                        </div>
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

      {/* TAB: STUDENTS DIRECTORY (Search / Sort / Filter) */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-brand-border">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by Student ID, name, email, phone..."
                value={stuSearch}
                onChange={(e) => setStuSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs text-brand-text outline-none focus:border-brand-primary"
              />
            </div>
            <select
              value={stuCountry}
              onChange={(e) => setStuCountry(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="">All Target Countries</option>
              {['Australia', 'Malaysia', 'Finland', 'China', 'South Korea', 'Hungary', 'Lithuania'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={stuLevel}
              onChange={(e) => setStuLevel(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="">All Academic Levels</option>
              <option value="HSC">HSC</option>
              <option value="A-Level">A-Level</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Masters">Masters</option>
            </select>
            <select
              value={stuSort}
              onChange={(e) => setStuSort(e.target.value)}
              className="h-10 px-3 bg-brand-surface border border-brand-border rounded font-satoshi text-xs font-semibold text-brand-text"
            >
              <option value="newest">Sort: Newest Registered</option>
              <option value="name_az">Sort: Name A–Z</option>
              <option value="gpa_desc">Sort: Highest GPA</option>
            </select>
          </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {filteredStudents.length === 0 ? (
              <div className="p-12 text-center font-satoshi text-sm text-brand-muted">
                No students match your search or filter criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-satoshi text-sm">
                  <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Name &amp; Email</th>
                      <th className="p-4">Academic / IELTS</th>
                      <th className="p-4">Target Country</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {filteredStudents.map((s) => (
                      <tr key={s._id} className="hover:bg-brand-bgSubtle/50">
                        <td className="p-4 font-mono text-xs font-bold text-brand-primary">
                          {s.studentId || s._id?.slice(-6).toUpperCase()}
                        </td>
                        <td className="p-4">
                          <Link
                            to={ROUTES.ADMIN_STUDENT_DETAIL(s._id)}
                            className="font-jakarta font-bold text-brand-primary hover:underline block"
                          >
                            {s.fullName}
                          </Link>
                          <div className="text-xs text-brand-muted">{s.email}</div>
                        </td>
                        <td className="p-4 text-xs">
                          {s.academicHistory?.[0]?.level || '—'} (GPA {s.academicHistory?.[0]?.gpa ?? '—'}) • IELTS{' '}
                          {s.englishTest?.score ?? '—'}
                        </td>
                        <td className="p-4 text-xs font-semibold">
                          {s.preferences?.countries?.[0] || '—'}
                        </td>
                        <td className="p-4 text-right">
                          <Link to={ROUTES.ADMIN_STUDENT_DETAIL(s._id)}>
                            <GlassButton variant="outline" size="sm">
                              <Eye className="w-3.5 h-3.5 mr-1" /> View Student
                            </GlassButton>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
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
