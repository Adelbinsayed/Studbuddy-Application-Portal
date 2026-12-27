import React, { useState } from 'react';
import { Users, DollarSign, Plus, CheckCircle2, Clock, X, ArrowUpRight, Building2 } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import AddStudentLeadModal from './AddStudentLeadModal';
import { Link } from 'react-router-dom';
import {
  useAgentLeads,
  useCreateLead,
  useAgentCommissions,
  useClaimCommission,
  useAgentApplications,
} from '../../shared/api/useAgentPortal';
import { ROUTES } from '../../lib/routes';
import { formatBDT, DESTINATIONS } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';

export default function AgentDashboard() {
  const user = tokenStorage.getUser();
  const { data: leads = [], isLoading: leadsLoading } = useAgentLeads();
  const { data: commResponse, isLoading: commLoading } = useAgentCommissions();
  const { data: agentApps = [] } = useAgentApplications();

  const createLeadMutation = useCreateLead();
  const claimCommMutation = useClaimCommission();

  const commissions = commResponse?.commissions || [];
  const summary = commResponse?.summary || { totalEarnedBDT: 0, totalPendingBDT: 0 };

  const [activeTab, setActiveTab] = useState('leads');
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false);

  const handleClaim = async (commId) => {
    try {
      await claimCommMutation.mutateAsync(commId);
      alert('Payout claim submitted for Admin review!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to claim commission.');
    }
  };

  if (leadsLoading || commLoading) {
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
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
        <div>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary flex items-center gap-2.5">
            <Building2 className="w-8 h-8 text-brand-accent shrink-0" />
            <span>{user?.agencyName || user?.fullName || 'Agency'} Partner Dashboard</span>
          </h1>
          <p className="font-satoshi text-brand-muted text-sm mt-1">
            Student Lead CRM, Application Submissions & Commission Payout Ledger
          </p>
        </div>

        <GlassButton variant="secondary" onClick={() => setAddLeadModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Student Lead
        </GlassButton>
      </div>

      {/* Commission Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider">
              Total Earnings (Paid)
            </span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-emerald-700">
            {formatBDT(summary.totalEarnedBDT)}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider">
              Pending Commissions
            </span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-amber-600">
            {formatBDT(summary.totalPendingBDT)}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-satoshi text-brand-muted uppercase font-bold tracking-wider">
              Active Student Leads
            </span>
            <Users className="w-5 h-5 text-brand-primary" />
          </div>
          <div className="font-jakarta font-extrabold text-3xl text-brand-text">
            {leads.length}
          </div>
        </GlassCard>

      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-brand-border">
        <button
          onClick={() => setActiveTab('leads')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] ${
            activeTab === 'leads'
              ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
              : 'border-transparent text-brand-muted hover:text-brand-text'
          }`}
        >
          Student Leads ({leads.length})
        </button>
        <button
          onClick={() => setActiveTab('commissions')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] ${
            activeTab === 'commissions'
              ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
              : 'border-transparent text-brand-muted hover:text-brand-text'
          }`}
        >
          Commission Ledger ({commissions.length})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] ${
            activeTab === 'applications'
              ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
              : 'border-transparent text-brand-muted hover:text-brand-text'
          }`}
        >
          Applications ({agentApps.length})
        </button>
      </div>

      {/* Tab 1: Student Leads CRM Table */}
      {activeTab === 'leads' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {leads.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No Student Leads Registered Yet"
              description="Add your first student lead to track academic profiles, submit university applications, and earn commissions on offers."
              action={
                <GlassButton variant="secondary" size="sm" onClick={() => setAddLeadModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add First Student Lead
                </GlassButton>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Target Country</th>
                    <th className="p-4">Registered Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                      <td className="p-4 font-jakarta font-bold text-brand-text">{lead.fullName}</td>
                      <td className="p-4 text-brand-muted">{lead.email}</td>
                      <td className="p-4 text-brand-muted">{lead.phone || '—'}</td>
                      <td className="p-4 font-medium text-brand-text">
                        {lead.preferences?.countries?.[0] || 'Malaysia'}
                      </td>
                      <td className="p-4 text-xs text-brand-muted">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {/* Tab 2: Commission Ledger Table */}
      {activeTab === 'commissions' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {commissions.length === 0 ? (
            <div className="p-12 text-center text-brand-muted font-satoshi text-sm">
              No commission records generated yet. Commissions are automatically credited upon student offer issuance.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">University</th>
                    <th className="p-4">Commission Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Claim Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {commissions.map((comm) => (
                    <tr key={comm._id} className="hover:bg-brand-bgSubtle/50 transition-colors">
                      <td className="p-4 font-jakarta font-bold text-brand-text">
                        {comm.student?.fullName || 'Student'}
                      </td>
                      <td className="p-4 text-brand-muted">
                        {comm.university?.name || 'Partner University'}
                      </td>
                      <td className="p-4 font-jakarta font-bold text-emerald-700">
                        {formatBDT(comm.amountBDT)}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={comm.status} />
                      </td>
                      <td className="p-4">
                        {comm.status === 'APPROVED' && comm.claimStatus !== 'CLAIMED' ? (
                          <GlassButton
                            variant="secondary"
                            size="sm"
                            onClick={() => handleClaim(comm._id)}
                          >
                            Claim Payout ৳
                          </GlassButton>
                        ) : comm.claimStatus === 'CLAIMED' ? (
                          <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded">
                            Claim Submitted
                          </span>
                        ) : (
                          <span className="text-xs text-brand-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {/* Tab 3: Agent Applications Pipeline */}
      {activeTab === 'applications' && (
        <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
          {agentApps.length === 0 ? (
            <EmptyState
              icon={ArrowUpRight}
              title="No Applications Submitted Yet"
              description="Browse partner universities and submit applications on behalf of your registered student leads."
              action={
                <Link to={ROUTES.UNIVERSITIES}>
                  <GlassButton variant="primary" size="sm">
                    Browse Universities & Apply
                  </GlassButton>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-satoshi text-sm">
                <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">University & Course</th>
                    <th className="p-4">Intake</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {agentApps.map((app) => (
                    <tr key={app._id} className="hover:bg-brand-bgSubtle/50">
                      <td className="p-4 font-jakarta font-bold text-brand-text">{app.student?.fullName}</td>
                      <td className="p-4">
                        <div className="font-semibold text-brand-text">{app.university?.name}</div>
                        <div className="text-xs text-brand-muted">{app.course?.name}</div>
                      </td>
                      <td className="p-4 text-xs">{app.intake}</td>
                      <td className="p-4"><StatusBadge status={app.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {/* Add Student Lead Full CRM Modal */}
      {addLeadModalOpen && (
        <AddStudentLeadModal
          onClose={() => setAddLeadModalOpen(false)}
          isSubmitting={createLeadMutation.isPending}
          onSubmit={async (formData) => {
            try {
              await createLeadMutation.mutateAsync(formData);
              setAddLeadModalOpen(false);
              alert('Student lead registered successfully!');
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to add student lead.');
            }
          }}
        />
      )}

    </div>
  );
}
