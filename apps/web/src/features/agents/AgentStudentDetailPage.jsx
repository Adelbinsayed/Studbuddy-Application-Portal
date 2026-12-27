import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  PlusCircle,
  User,
  GraduationCap,
  FileText,
  CheckCircle2,
  Pencil,
  Eye,
  X,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import {
  useAgentLeads,
  useUpdateLead,
  useAgentApplications,
  useUpdateAgentApplication,
} from '../../shared/api/useAgentPortal';
import { ROUTES } from '../../lib/routes';
import { DESTINATIONS } from '../../shared/utils';

const FOLLOW_UP_STATUSES = [
  'New Lead',
  'Contacted',
  'Documents Pending',
  'Application Ready',
  'Submitted',
  'Offer Received',
];

const PRIORITIES = ['High', 'Normal', 'Low'];

export default function AgentStudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: leads = [], isLoading: leadsLoading } = useAgentLeads();
  const { data: allApps = [] } = useAgentApplications();
  const updateLeadMutation = useUpdateLead();
  const updateAppMutation = useUpdateAgentApplication();

  const student = useMemo(() => leads.find((l) => l._id === id), [leads, id]);
  const studentApps = useMemo(
    () => allApps.filter((a) => String(a.student?._id || a.student) === String(id)),
    [allApps, id]
  );

  const [isEditing, setIsEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [editingApp, setEditingApp] = useState(null);
  const [appIntake, setAppIntake] = useState('');
  const [appSop, setAppSop] = useState('');
  const [appNote, setAppNote] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    dob: '',
    gender: 'Male',
    maritalStatus: 'Unmarried',
    passportNumber: '',
    presentAddress: '',
    eduLevel: 'HSC',
    eduInstitution: '',
    eduGpa: '',
    eduYear: '',
    englishType: 'IELTS',
    englishScore: '',
    targetCountry: 'Malaysia',
    studyLevel: 'Bachelor',
    intake: 'September 2026',
    followUpStatus: 'New Lead',
    priority: 'Normal',
    counselorNotes: '',
  });

  useEffect(() => {
    if (!student) return;
    const firstEdu = student.academicHistory?.[0] || {};
    setForm({
      fullName: student.fullName || '',
      phone: student.phone || '',
      dob: student.dob || '',
      gender: student.gender || 'Male',
      maritalStatus: student.maritalStatus || 'Unmarried',
      passportNumber: student.passportNumber || '',
      presentAddress: student.presentAddress || '',
      eduLevel: firstEdu.level || 'HSC',
      eduInstitution: firstEdu.institution || firstEdu.board || '',
      eduGpa: firstEdu.gpa ?? '',
      eduYear: firstEdu.graduationYear ?? '',
      englishType: student.englishTest?.type || 'IELTS',
      englishScore: student.englishTest?.score ?? '',
      targetCountry: student.preferences?.countries?.[0] || 'Malaysia',
      studyLevel: student.preferences?.studyLevel || 'Bachelor',
      intake: student.preferences?.intake || 'September 2026',
      followUpStatus: student.crmMetadata?.followUpStatus || 'New Lead',
      priority: student.crmMetadata?.priority || 'Normal',
      counselorNotes: student.crmMetadata?.counselorNotes || '',
    });
  }, [student]);

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    const firstEdu = student?.academicHistory?.[0] || {};
    try {
      await updateLeadMutation.mutateAsync({
        id: student._id,
        data: {
          fullName: form.fullName,
          phone: form.phone,
          dob: form.dob,
          gender: form.gender,
          maritalStatus: form.maritalStatus,
          passportNumber: form.passportNumber,
          presentAddress: form.presentAddress,
          academicHistory: [
            {
              ...firstEdu,
              level: form.eduLevel,
              institution: form.eduInstitution,
              board: form.eduInstitution,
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
            ...(student.preferences || {}),
            countries: [form.targetCountry],
            studyLevel: form.studyLevel,
            intake: form.intake,
          },
          crmMetadata: {
            ...(student.crmMetadata || {}),
            followUpStatus: form.followUpStatus,
            priority: form.priority,
            counselorNotes: form.counselorNotes,
          },
        },
      });
      setIsEditing(false);
      setSavedMsg('Student profile updated successfully.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update student.');
    }
  };

  const handleCreateApplication = () => {
    const params = new URLSearchParams({
      forStudentId: student._id,
      forStudentName: student.fullName || 'Student',
    });
    navigate(`${ROUTES.UNIVERSITIES}?${params.toString()}`);
  };

  const openAppEdit = (app) => {
    setEditingApp(app);
    setAppIntake(app.intake || 'September 2026');
    setAppSop(app.sopText || '');
    setAppNote('');
  };

  const handleSaveApp = async (e) => {
    e.preventDefault();
    try {
      await updateAppMutation.mutateAsync({
        id: editingApp._id,
        data: { intake: appIntake, sopText: appSop, note: appNote.trim() || undefined },
      });
      setEditingApp(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application.');
    }
  };

  if (leadsLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <GlassCard className="p-12 animate-pulse text-center">
          <div className="h-6 bg-gray-200 rounded w-1/3 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <GlassCard className="p-10">
          <h2 className="font-jakarta font-bold text-2xl text-brand-alert">Student Lead Not Found</h2>
          <p className="font-satoshi text-sm text-brand-muted mt-2 mb-6">
            This student lead may not exist or does not belong to your agency.
          </p>
          <Link to={ROUTES.AGENT_DASHBOARD}>
            <GlassButton variant="primary">Back to Agent Dashboard</GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const inputClass =
    'w-full h-10 px-3 bg-white border border-brand-border rounded-lg font-satoshi text-sm text-brand-text focus:border-brand-primary outline-none';

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <Link
            to={ROUTES.AGENT_DASHBOARD}
            className="inline-flex items-center gap-1.5 text-xs font-jakarta font-bold text-brand-primary hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Agent Dashboard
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
            <span>
              {student.email} • {student.phone || 'No phone'} • Status:{' '}
              <strong className="text-brand-text">{student.crmMetadata?.followUpStatus || 'New Lead'}</strong>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <GlassButton
            variant="outline"
            onClick={() => {
              setIsEditing(!isEditing);
              setSavedMsg('');
            }}
          >
            {isEditing ? (
              <>
                <Eye className="w-4 h-4 mr-1.5" /> View Mode
              </>
            ) : (
              <>
                <Pencil className="w-4 h-4 mr-1.5" /> Edit Student
              </>
            )}
          </GlassButton>

          <GlassButton variant="secondary" onClick={handleCreateApplication}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Create Application
          </GlassButton>
        </div>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-satoshi text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Student Full Details / Edit Form */}
      <GlassCard className="p-6 sm:p-8">
        {!isEditing ? (
          <div className="space-y-6 font-satoshi text-sm">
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
                <span className="text-xs text-brand-muted block">Passport Number</span>
                <span className="font-semibold text-brand-text">{student.passportNumber || '—'}</span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Date of Birth / Gender</span>
                <span className="font-semibold text-brand-text">
                  {student.dob || '—'} • {student.gender || '—'}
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
                  {form.eduLevel} — GPA {form.eduGpa || '—'}
                </div>
                <div className="text-xs text-brand-muted">
                  {form.eduInstitution || 'Institution not specified'} ({form.eduYear || '—'})
                </div>
              </div>

              <div className="p-4 rounded-xl border border-brand-border bg-white space-y-1">
                <div className="text-xs font-jakarta font-bold text-brand-primary uppercase">
                  English Proficiency
                </div>
                <div className="font-jakarta font-bold text-base text-brand-text pt-1">
                  {form.englishType} — Score {form.englishScore || '—'}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-brand-border bg-white space-y-1">
                <div className="text-xs font-jakarta font-bold text-brand-primary uppercase">
                  Study Preferences
                </div>
                <div className="font-jakarta font-bold text-base text-brand-text pt-1">
                  {form.targetCountry} ({form.studyLevel})
                </div>
                <div className="text-xs text-brand-muted">Target Intake: {form.intake}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-brand-border bg-white space-y-2">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded bg-brand-primary/10 text-brand-primary font-jakarta font-bold text-xs">
                  Follow-up: {form.followUpStatus}
                </span>
                <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-jakarta font-bold text-xs">
                  Priority: {form.priority}
                </span>
              </div>
              <div>
                <span className="text-xs text-brand-muted block">Counselor Notes</span>
                <p className="text-brand-text mt-0.5">{form.counselorNotes || 'No counselor notes added yet.'}</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveStudent} className="space-y-5 font-satoshi text-sm">
            <h3 className="font-jakarta font-bold text-lg text-brand-primary">Edit Student Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <label className="text-xs font-semibold text-brand-muted block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className={inputClass}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Education Level</label>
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
                <label className="text-xs font-semibold text-brand-muted block mb-1">Institution / Board</label>
                <input
                  value={form.eduInstitution}
                  onChange={(e) => setForm({ ...form, eduInstitution: e.target.value })}
                  className={inputClass}
                />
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
                <label className="text-xs font-semibold text-brand-muted block mb-1">Graduation Year</label>
                <input
                  type="number"
                  value={form.eduYear}
                  onChange={(e) => setForm({ ...form, eduYear: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                <label className="text-xs font-semibold text-brand-muted block mb-1">English Score</label>
                <input
                  type="number"
                  step="0.5"
                  value={form.englishScore}
                  onChange={(e) => setForm({ ...form, englishScore: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Target Country</label>
                <select
                  value={form.targetCountry}
                  onChange={(e) => setForm({ ...form, targetCountry: e.target.value })}
                  className={inputClass}
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Target Degree</label>
                <select
                  value={form.studyLevel}
                  onChange={(e) => setForm({ ...form, studyLevel: e.target.value })}
                  className={inputClass}
                >
                  <option value="Bachelor">Bachelor</option>
                  <option value="Master">Master</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Foundation">Foundation</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Target Intake</label>
                <input
                  value={form.intake}
                  onChange={(e) => setForm({ ...form, intake: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Follow-up Status</label>
                <select
                  value={form.followUpStatus}
                  onChange={(e) => setForm({ ...form, followUpStatus: e.target.value })}
                  className={inputClass}
                >
                  {FOLLOW_UP_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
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
                    <option key={p} value={p}>{p}</option>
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
                className="w-full p-3 bg-white border border-brand-border rounded-lg text-sm text-brand-text focus:border-brand-primary outline-none"
              />
            </div>

            <div className="flex justify-end gap-3">
              <GlassButton type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary" disabled={updateLeadMutation.isPending}>
                <Save className="w-4 h-4 mr-1.5" />
                {updateLeadMutation.isPending ? 'Saving...' : 'Save Student Changes'}
              </GlassButton>
            </div>
          </form>
        )}
      </GlassCard>

      {/* Applications Submitted for this Student */}
      <GlassCard className="p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-brand-border pb-4">
          <h2 className="font-jakarta font-bold text-xl text-brand-primary flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-accent" />
            Applications for {student.fullName} ({studentApps.length})
          </h2>
          <GlassButton variant="secondary" size="sm" onClick={handleCreateApplication}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Application
          </GlassButton>
        </div>

        {studentApps.length === 0 ? (
          <p className="font-satoshi text-sm text-brand-muted py-6 text-center">
            No applications submitted for this student yet. Click &ldquo;Create Application&rdquo; to browse universities &amp; degrees.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-satoshi text-sm">
              <thead className="bg-brand-bgSubtle border-b border-brand-border font-jakarta font-bold text-xs text-brand-primary uppercase">
                <tr>
                  <th className="p-3.5">App ID</th>
                  <th className="p-3.5">University &amp; Course</th>
                  <th className="p-3.5">Intake</th>
                  <th className="p-3.5">Route</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {studentApps.map((app) => (
                  <tr key={app._id} className="hover:bg-brand-bgSubtle/50">
                    <td className="p-3.5 font-mono text-xs font-bold text-brand-primary">
                      {app.applicationId || app._id?.slice(-6).toUpperCase()}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-brand-text">{app.university?.name}</div>
                      <div className="text-xs text-brand-muted">{app.course?.name}</div>
                    </td>
                    <td className="p-3.5 text-xs">{app.intake}</td>
                    <td className="p-3.5 text-xs font-mono">{app.routePath || 'VIA_ADMIN'}</td>
                    <td className="p-3.5"><StatusBadge status={app.status} /></td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openAppEdit(app)}
                        className="px-2.5 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-jakarta font-semibold hover:bg-brand-primary-hover inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Edit Application Modal */}
      {editingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-[#FCFDFB] border border-brand-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border">
              <div>
                <h3 className="font-jakarta font-bold text-lg text-brand-primary">Edit Application</h3>
                <p className="font-satoshi text-xs text-brand-muted">{editingApp.university?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="p-2 text-brand-muted hover:text-brand-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveApp} className="p-6 space-y-4 font-satoshi text-sm">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Intake</label>
                <input
                  required
                  value={appIntake}
                  onChange={(e) => setAppIntake(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">SOP / Notes</label>
                <textarea
                  rows={4}
                  value={appSop}
                  onChange={(e) => setAppSop(e.target.value)}
                  className="w-full p-3 bg-white border border-brand-border rounded-lg text-sm text-brand-text focus:border-brand-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Update Note (optional)</label>
                <input
                  placeholder="e.g. Updated intake or SOP"
                  value={appNote}
                  onChange={(e) => setAppNote(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex justify-end gap-3">
                <GlassButton type="button" variant="outline" onClick={() => setEditingApp(null)}>
                  Cancel
                </GlassButton>
                <GlassButton type="submit" variant="primary" disabled={updateAppMutation.isPending}>
                  <Save className="w-4 h-4 mr-1.5" />
                  {updateAppMutation.isPending ? 'Saving...' : 'Save Application'}
                </GlassButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
