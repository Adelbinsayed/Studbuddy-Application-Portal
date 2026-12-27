import React, { useState, useMemo } from 'react';
import {
  Users,
  DollarSign,
  Plus,
  Clock,
  X,
  ArrowUpRight,
  Building2,
  Search,
  Eye,
  Pencil,
  Save,
  CheckCircle2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import AddStudentLeadModal from './AddStudentLeadModal';
import {
  useAgentLeads,
  useCreateLead,
  useUpdateLead,
  useAgentCommissions,
  useClaimCommission,
  useAgentApplications,
  useUpdateAgentApplication,
} from '../../shared/api/useAgentPortal';
import { ROUTES } from '../../lib/routes';
import { formatBDT, DESTINATIONS, APPLICATION_STATUS } from '../../shared/utils';
import { tokenStorage } from '../../lib/tokenStorage';

const FOLLOW_UP_STATUSES = [
  'New Lead',
  'Contacted',
  'Documents Pending',
  'Application Ready',
  'Submitted',
  'Offer Received',
];

const PRIORITIES = ['High', 'Normal', 'Low'];

function StudentLeadDetailModal({ lead, initialMode = 'view', onClose, onSave, isSaving }) {
  const [mode, setMode] = useState(initialMode);
  const firstEdu = lead.academicHistory?.[0] || {};
  const [form, setForm] = useState({
    fullName: lead.fullName || '',
    phone: lead.phone || '',
    passportNumber: lead.passportNumber || '',
    presentAddress: lead.presentAddress || '',
    eduLevel: firstEdu.level || 'HSC',
    eduGpa: firstEdu.gpa ?? '',
    eduYear: firstEdu.graduationYear ?? '',
    englishType: lead.englishTest?.type || 'IELTS',
    englishScore: lead.englishTest?.score ?? '',
    targetCountry: lead.preferences?.countries?.[0] || 'Malaysia',
    studyLevel: lead.preferences?.studyLevel || 'Bachelor',
    intake: lead.preferences?.intake || 'September 2026',
    followUpStatus: lead.crmMetadata?.followUpStatus || 'New Lead',
    priority: lead.crmMetadata?.priority || 'Normal',
    counselorNotes: lead.crmMetadata?.counselorNotes || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    await onSave(lead._id, {
      fullName: form.fullName,
      phone: form.phone,
      passportNumber: form.passportNumber,
      presentAddress: form.presentAddress,
      academicHistory: [
        {
          ...firstEdu,
          level: form.eduLevel,
          gpa: form.eduGpa !== '' ? Number(form.eduGpa) : 0,
          scale: ['Bachelor', 'Masters', 'Master', 'PhD'].includes(form.eduLevel) ? 4.0 : 5.0,
          graduationYear: form.eduYear !== '' ? Number(form.eduYear) : 2024,
        },
      ],
      englishTest: {
        type: form.englishType,
        score: form.englishScore !== '' ? Number(form.englishScore) : 0,
      },
      preferences: {
        ...(lead.preferences || {}),
        countries: [form.targetCountry],
        studyLevel: form.studyLevel,
        intake: form.intake,
      },
      crmMetadata: {
        ...(lead.crmMetadata || {}),
        followUpStatus: form.followUpStatus,
        priority: form.priority,
        counselorNotes: form.counselorNotes,
      },
    });
  };

  const inputClass =
    'w-full h-10 px-3 bg-white border border-brand-border rounded-lg font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-[#FCFDFB] border border-brand-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border sticky top-0 bg-[#FCFDFB] z-10">
          <div>
            <h2 className="font-jakarta font-extrabold text-xl text-brand-primary">
              {mode === 'edit' ? 'Edit Student Lead' : 'Student Lead Profile'}
            </h2>
            <p className="font-satoshi text-xs text-brand-muted">{lead.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode(mode === 'view' ? 'edit' : 'view')}
              className="px-3 py-1.5 rounded-lg border border-brand-border font-jakarta font-semibold text-xs text-brand-primary hover:bg-brand-primary/5 flex items-center gap-1.5 cursor-pointer"
            >
              {mode === 'view' ? (
                <>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> View
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-brand-muted hover:text-brand-text rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {mode === 'view' ? (
          <div className="p-6 space-y-5 font-satoshi text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-brand-bgSubtle p-4 rounded-xl border border-brand-border">
              <div>
                <span className="text-xs text-brand-muted block">Full Name</span>
                <span className="font-jakarta font-bold text-brand-text">{lead.fullName}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Phone</span>
                <span className="font-semibold text-brand-text">{lead.phone || '—'}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Passport No</span>
                <span className="font-semibold text-brand-text">{lead.passportNumber || '—'}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Address</span>
                <span className="font-semibold text-brand-text">{lead.presentAddress || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl border border-brand-border bg-white">
                <span className="text-xs text-brand-muted block">Academic</span>
                <span className="font-jakarta font-bold text-brand-text">
                  {firstEdu.level || 'HSC'} • GPA {firstEdu.gpa ?? '—'}
                </span>
                <span className="block text-xs text-brand-muted mt-0.5">
                  Year: {firstEdu.graduationYear || '—'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-brand-border bg-white">
                <span className="text-xs text-brand-muted block">English Proficiency</span>
                <span className="font-jakarta font-bold text-brand-text">
                  {lead.englishTest?.type || 'IELTS'} {lead.englishTest?.score ?? '—'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-brand-border bg-white">
                <span className="text-xs text-brand-muted block">Target Preference</span>
                <span className="font-jakarta font-bold text-brand-text">
                  {lead.preferences?.countries?.[0] || 'Malaysia'} ({lead.preferences?.studyLevel || 'Bachelor'})
                </span>
                <span className="block text-xs text-brand-muted mt-0.5">
                  Intake: {lead.preferences?.intake || '—'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-brand-border bg-white space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-brand-primary/10 text-brand-primary font-jakarta font-bold text-xs">
                  Status: {lead.crmMetadata?.followUpStatus || 'New Lead'}
                </span>
                <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-jakarta font-bold text-xs">
                  Priority: {lead.crmMetadata?.priority || 'Normal'}
                </span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Counselor Notes</span>
                <p className="text-brand-text mt-0.5">
                  {lead.crmMetadata?.counselorNotes || 'No counselor notes added yet.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-4 font-satoshi text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Full Name</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Passport Number</label>
                <input
                  value={form.passportNumber}
                  onChange={(e) => setForm({ ...form, passportNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Present Address</label>
                <input
                  value={form.presentAddress}
                  onChange={(e) => setForm({ ...form, presentAddress: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Edu Level</label>
                <select
                  value={form.eduLevel}
                  onChange={(e) => setForm({ ...form, eduLevel: e.target.value })}
                  className={inputClass}
                >
                  <option value="HSC">HSC</option>
                  <option value="A-Level">A-Level</option>
                  <option value="Bachelor">Bachelor</option>
                  <option value="Masters">Masters</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">GPA / CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.eduGpa}
                  onChange={(e) => setForm({ ...form, eduGpa: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">English Test</label>
                <select
                  value={form.englishType}
                  onChange={(e) => setForm({ ...form, englishType: e.target.value })}
                  className={inputClass}
                >
                  <option value="IELTS">IELTS</option>
                  <option value="PTE">PTE</option>
                  <option value="TOEFL">TOEFL</option>
                  <option value="Duolingo">Duolingo</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Score</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.englishScore}
                  onChange={(e) => setForm({ ...form, englishScore: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Target Country</label>
                <select
                  value={form.targetCountry}
                  onChange={(e) => setForm({ ...form, targetCountry: e.target.value })}
                  className={inputClass}
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Follow-up Status</label>
                <select
                  value={form.followUpStatus}
                  onChange={(e) => setForm({ ...form, followUpStatus: e.target.value })}
                  className={inputClass}
                >
                  {FOLLOW_UP_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className={inputClass}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-brand-muted block mb-1">Counselor Notes</label>
              <textarea
                rows={3}
                value={form.counselorNotes}
                onChange={(e) => setForm({ ...form, counselorNotes: e.target.value })}
                className="w-full p-3 bg-white border border-brand-border rounded-lg font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <GlassButton type="button" variant="outline" onClick={onClose}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary" disabled={isSaving}>
                <Save className="w-4 h-4 mr-1.5" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </GlassButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function AgentApplicationModal({ app, initialMode = 'view', onClose, onSave, isSaving }) {
  const [mode, setMode] = useState(initialMode);
  const [intake, setIntake] = useState(app.intake || 'September 2026');
  const [sopText, setSopText] = useState(app.sopText || '');
  const [note, setNote] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    await onSave(app._id, { intake, sopText, note: note.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-[#FCFDFB] border border-brand-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border sticky top-0 bg-[#FCFDFB] z-10">
          <div>
            <h2 className="font-jakarta font-extrabold text-xl text-brand-primary">
              {mode === 'edit' ? 'Edit Application' : 'Application Details'}
            </h2>
            <p className="font-satoshi text-xs text-brand-muted">
              {app.student?.fullName} • {app.university?.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode(mode === 'view' ? 'edit' : 'view')}
              className="px-3 py-1.5 rounded-lg border border-brand-border font-jakarta font-semibold text-xs text-brand-primary hover:bg-brand-primary/5 flex items-center gap-1.5 cursor-pointer"
            >
              {mode === 'view' ? (
                <>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> View
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-brand-muted hover:text-brand-text rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {mode === 'view' ? (
          <div className="p-6 space-y-5 font-satoshi text-sm">
            <div className="flex items-center justify-between bg-brand-bgSubtle p-4 rounded-xl border border-brand-border">
              <div>
                <div className="font-jakarta font-bold text-brand-text text-base">{app.course?.name}</div>
                <div className="text-xs text-brand-muted">
                  {app.university?.name} • {app.university?.city}, {app.university?.country}
                </div>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-xs text-brand-muted block">Student</span>
                <span className="font-semibold text-brand-text">{app.student?.fullName}</span>
                <span className="block text-xs text-brand-muted">{app.student?.email}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Intake</span>
                <span className="font-semibold text-brand-text">{app.intake}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Routing Mode</span>
                <span className="font-semibold text-brand-text">{app.routingMode || 'VIA_ADMIN'}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-brand-muted block mb-1">Statement of Purpose / Notes</span>
              <div className="p-3.5 rounded-xl border border-brand-border bg-white text-brand-text whitespace-pre-wrap">
                {app.sopText || 'No SOP text provided.'}
              </div>
            </div>

            {app.statusHistory?.length > 0 && (
              <div>
                <span className="text-xs text-brand-muted block mb-2">Status Timeline</span>
                <div className="space-y-2">
                  {app.statusHistory.map((h, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs bg-white p-2.5 rounded-lg border border-brand-border">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-brand-text">{h.status}</span>
                        {h.note && <span className="text-brand-muted"> — {h.note}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-4 font-satoshi text-sm">
            <div>
              <label className="text-xs font-semibold text-brand-muted block mb-1">Intake</label>
              <input
                required
                value={intake}
                onChange={(e) => setIntake(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm text-brand-text focus:border-brand-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-brand-muted block mb-1">Statement of Purpose (SOP)</label>
              <textarea
                rows={4}
                value={sopText}
                onChange={(e) => setSopText(e.target.value)}
                className="w-full p-3 bg-white border border-brand-border rounded-lg text-sm text-brand-text focus:border-brand-primary outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-brand-muted block mb-1">Update Note (optional)</label>
              <input
                placeholder="e.g. Updated SOP and intake preference"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm text-brand-text focus:border-brand-primary outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <GlassButton type="button" variant="outline" onClick={onClose}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary" disabled={isSaving}>
                <Save className="w-4 h-4 mr-1.5" />
                {isSaving ? 'Saving...' : 'Save Application'}
              </GlassButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AgentDashboard() {
  const navigate = useNavigate();
  const user = tokenStorage.getUser();
  const { data: leads = [], isLoading: leadsLoading } = useAgentLeads();
  const { data: commResponse, isLoading: commLoading } = useAgentCommissions();
  const { data: agentApps = [] } = useAgentApplications();

  const createLeadMutation = useCreateLead();
  const updateLeadMutation = useUpdateLead();
  const updateAppMutation = useUpdateAgentApplication();
  const claimCommMutation = useClaimCommission();

  const commissions = commResponse?.commissions || [];
  const summary = commResponse?.summary || { totalEarnedBDT: 0, totalPendingBDT: 0 };

  const [activeTab, setActiveTab] = useState('leads');
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false);

  // Search & Filter State
  const [leadSearch, setLeadSearch] = useState('');
  const [leadCountry, setLeadCountry] = useState('');
  const [leadStatus, setLeadStatus] = useState('');
  const [leadPriority, setLeadPriority] = useState('');

  const [appSearch, setAppSearch] = useState('');
  const [appStatus, setAppStatus] = useState('');
  const [appCountry, setAppCountry] = useState('');

  const [commSearch, setCommSearch] = useState('');
  const [commStatus, setCommStatus] = useState('');

  // Active View/Edit Modal State
  const [selectedLead, setSelectedLead] = useState(null); // { lead, mode }
  const [selectedApp, setSelectedApp] = useState(null); // { app, mode }

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const q = leadSearch.trim().toLowerCase();
      if (
        q &&
        !`${l.studentId || ''} ${l.fullName || ''} ${l.email || ''} ${l.phone || ''} ${l.passportNumber || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (leadCountry && (l.preferences?.countries?.[0] || '') !== leadCountry) return false;
      if (leadStatus && (l.crmMetadata?.followUpStatus || 'New Lead') !== leadStatus) return false;
      if (leadPriority && (l.crmMetadata?.priority || 'Normal') !== leadPriority) return false;
      return true;
    });
  }, [leads, leadSearch, leadCountry, leadStatus, leadPriority]);

  const filteredApps = useMemo(() => {
    return agentApps.filter((a) => {
      const q = appSearch.trim().toLowerCase();
      if (
        q &&
        !`${a.applicationId || ''} ${a.student?.studentId || ''} ${a.student?.fullName || ''} ${a.student?.email || ''} ${a.university?.name || ''} ${a.course?.name || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (appStatus && a.status !== appStatus) return false;
      if (appCountry && a.university?.country !== appCountry) return false;
      return true;
    });
  }, [agentApps, appSearch, appStatus, appCountry]);

  const filteredCommissions = useMemo(() => {
    return commissions.filter((c) => {
      const q = commSearch.trim().toLowerCase();
      if (
        q &&
        !`${c.student?.fullName || ''} ${c.university?.name || ''}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (commStatus && c.status !== commStatus) return false;
      return true;
    });
  }, [commissions, commSearch, commStatus]);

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
            Student Lead CRM, Application Submissions &amp; Commission Payout Ledger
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
      <div className="flex border-b border-brand-border overflow-x-auto">
        <button
          onClick={() => setActiveTab('leads')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] whitespace-nowrap ${
            activeTab === 'leads'
              ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
              : 'border-transparent text-brand-muted hover:text-brand-text'
          }`}
        >
          Student Leads ({leads.length})
        </button>
        <button
          onClick={() => setActiveTab('commissions')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] whitespace-nowrap ${
            activeTab === 'commissions'
              ? 'border-brand-primary text-brand-primary bg-brand-primary/5'
              : 'border-transparent text-brand-muted hover:text-brand-text'
          }`}
        >
          Commission Ledger ({commissions.length})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`py-3 px-6 font-jakarta font-bold text-sm border-b-2 transition-all min-h-[44px] whitespace-nowrap ${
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
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white p-4 rounded-xl border border-brand-border">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student by name, email, phone, passport..."
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none focus:border-brand-primary"
              />
            </div>
            <select
              value={leadCountry}
              onChange={(e) => setLeadCountry(e.target.value)}
              className="h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
            >
              <option value="">All Countries</option>
              {DESTINATIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={leadStatus}
              onChange={(e) => setLeadStatus(e.target.value)}
              className="h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
            >
              <option value="">All Follow-up Statuses</option>
              {FOLLOW_UP_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={leadPriority}
                onChange={(e) => setLeadPriority(e.target.value)}
                className="flex-1 h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
              >
                <option value="">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {(leadSearch || leadCountry || leadStatus || leadPriority) && (
                <button
                  type="button"
                  onClick={() => {
                    setLeadSearch('');
                    setLeadCountry('');
                    setLeadStatus('');
                    setLeadPriority('');
                  }}
                  className="px-3 h-10 rounded-lg border border-brand-border text-xs font-jakarta font-semibold text-brand-alert hover:bg-brand-bgSubtle cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {filteredLeads.length === 0 ? (
              <EmptyState
                icon={Users}
                title={leads.length === 0 ? 'No Student Leads Registered Yet' : 'No Leads Match Your Search'}
                description={
                  leads.length === 0
                    ? 'Add your first student lead to track academic profiles, submit university applications, and earn commissions on offers.'
                    : 'Try clearing or adjusting your search filters.'
                }
                action={
                  leads.length === 0 ? (
                    <GlassButton variant="secondary" size="sm" onClick={() => setAddLeadModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-1.5" />
                      Add First Student Lead
                    </GlassButton>
                  ) : null
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-satoshi text-sm">
                  <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Student ID</th>
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Target Country</th>
                      <th className="p-4">Status / Priority</th>
                      <th className="p-4">Registered</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead._id}
                        onClick={() => navigate(ROUTES.AGENT_STUDENT_DETAIL(lead._id))}
                        className="hover:bg-brand-bgSubtle/70 transition-colors cursor-pointer"
                      >
                        <td className="p-4 font-mono text-xs font-bold text-brand-primary">
                          {lead.studentId || lead._id?.slice(-6).toUpperCase()}
                        </td>
                        <td className="p-4">
                          <div className="font-jakarta font-bold text-brand-primary hover:underline">{lead.fullName}</div>
                          <div className="text-xs text-brand-muted">{lead.email}</div>
                        </td>
                        <td className="p-4 text-brand-muted text-xs">{lead.phone || '—'}</td>
                        <td className="p-4 font-medium text-brand-text">
                          {lead.preferences?.countries?.[0] || 'Malaysia'}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary text-[11px] font-semibold">
                              {lead.crmMetadata?.followUpStatus || 'New Lead'}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-semibold">
                              {lead.crmMetadata?.priority || 'Normal'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-xs text-brand-muted">
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate(ROUTES.AGENT_STUDENT_DETAIL(lead._id))}
                              className="px-3 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-jakarta font-semibold hover:bg-brand-primary-hover inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> Open Student
                            </button>
                          </div>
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

      {/* Tab 2: Commission Ledger Table */}
      {activeTab === 'commissions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-brand-border">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search commission by student or university..."
                value={commSearch}
                onChange={(e) => setCommSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none focus:border-brand-primary"
              />
            </div>
            <select
              value={commStatus}
              onChange={(e) => setCommStatus(e.target.value)}
              className="h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED</option>
              <option value="PAID">PAID</option>
            </select>
          </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {filteredCommissions.length === 0 ? (
              <div className="p-12 text-center text-brand-muted font-satoshi text-sm">
                No matching commission records found.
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
                    {filteredCommissions.map((comm) => (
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
        </div>
      )}

      {/* Tab 3: Agent Applications Pipeline */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-brand-border">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by student, university, or course..."
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none focus:border-brand-primary"
              />
            </div>
            <select
              value={appCountry}
              onChange={(e) => setAppCountry(e.target.value)}
              className="h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
            >
              <option value="">All Countries</option>
              {DESTINATIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={appStatus}
                onChange={(e) => setAppStatus(e.target.value)}
                className="flex-1 h-10 px-3 bg-brand-bgSubtle border border-brand-border rounded-lg font-satoshi text-xs text-brand-text outline-none"
              >
                <option value="">All Statuses</option>
                {Object.values(APPLICATION_STATUS).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {(appSearch || appCountry || appStatus) && (
                <button
                  type="button"
                  onClick={() => {
                    setAppSearch('');
                    setAppCountry('');
                    setAppStatus('');
                  }}
                  className="px-3 h-10 rounded-lg border border-brand-border text-xs font-jakarta font-semibold text-brand-alert hover:bg-brand-bgSubtle cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <GlassCard className="p-0 overflow-hidden shadow-lg border-brand-border">
            {filteredApps.length === 0 ? (
              <EmptyState
                icon={ArrowUpRight}
                title={agentApps.length === 0 ? 'No Applications Submitted Yet' : 'No Applications Match Your Filter'}
                description={
                  agentApps.length === 0
                    ? 'Browse partner universities and submit applications on behalf of your registered student leads.'
                    : 'Try clearing or adjusting your search filters.'
                }
                action={
                  agentApps.length === 0 ? (
                    <Link to={ROUTES.UNIVERSITIES}>
                      <GlassButton variant="primary" size="sm">
                        Browse Universities &amp; Apply
                      </GlassButton>
                    </Link>
                  ) : null
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-satoshi text-sm">
                  <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase tracking-wider">
                    <tr>
                      <th className="p-4">App ID</th>
                      <th className="p-4">Student</th>
                      <th className="p-4">University &amp; Course</th>
                      <th className="p-4">Intake</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {filteredApps.map((app) => (
                      <tr key={app._id} className="hover:bg-brand-bgSubtle/50">
                        <td className="p-4 font-mono text-xs font-bold text-brand-primary">
                          {app.applicationId || app._id?.slice(-6).toUpperCase()}
                        </td>
                        <td className="p-4">
                          <div className="font-jakarta font-bold text-brand-text">{app.student?.fullName}</div>
                          <div className="text-xs text-brand-muted">
                            {app.student?.studentId ? `${app.student.studentId} • ` : ''}
                            {app.student?.email}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-brand-text">{app.university?.name}</div>
                          <div className="text-xs text-brand-muted">{app.course?.name}</div>
                        </td>
                        <td className="p-4 text-xs">{app.intake}</td>
                        <td className="p-4"><StatusBadge status={app.status} /></td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedApp({ app, mode: 'view' })}
                              className="px-2.5 py-1.5 rounded-lg border border-brand-border text-xs font-jakarta font-semibold text-brand-text hover:bg-brand-bgSubtle inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedApp({ app, mode: 'edit' })}
                              className="px-2.5 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-jakarta font-semibold hover:bg-brand-primary-hover inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                          </div>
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

      {/* View / Edit Student Lead Modal */}
      {selectedLead && (
        <StudentLeadDetailModal
          lead={selectedLead.lead}
          initialMode={selectedLead.mode}
          isSaving={updateLeadMutation.isPending}
          onClose={() => setSelectedLead(null)}
          onSave={async (id, data) => {
            try {
              await updateLeadMutation.mutateAsync({ id, data });
              setSelectedLead(null);
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to update student lead.');
            }
          }}
        />
      )}

      {/* View / Edit Application Modal */}
      {selectedApp && (
        <AgentApplicationModal
          app={selectedApp.app}
          initialMode={selectedApp.mode}
          isSaving={updateAppMutation.isPending}
          onClose={() => setSelectedApp(null)}
          onSave={async (id, data) => {
            try {
              await updateAppMutation.mutateAsync({ id, data });
              setSelectedApp(null);
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to update application.');
            }
          }}
        />
      )}
    </div>
  );
}
