import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Mail,
  Inbox,
  Send,
  Search,
  Plus,
  Paperclip,
  X,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import StatusBadge from '../../components/ui/StatusBadge';
import { useMailbox, useMarkThreadRead, useSendMessage } from '../../shared/api/useMessages';
import { tokenStorage } from '../../lib/tokenStorage';
import { ROUTES, getDashboardRoute } from '../../lib/routes';

const EMAIL_TEMPLATES = [
  {
    label: 'Missing Documents Request',
    subject: 'Action Required: Missing Documents for Your Application',
    body: 'Hello,\n\nWe reviewed your application and noticed the following documents are missing or unclear:\n1. Attested Academic Transcript\n2. Updated Passport Copy / IELTS Score Report\n\nPlease reply to this email thread or upload them at your earliest convenience.\n\nBest regards,\nStudyBuddy Admissions Desk',
  },
  {
    label: 'Status Update Query',
    subject: 'Inquiry: Application Status & Offer Update',
    body: 'Hello Team,\n\nCould you please share an update on the current review status of this application and expected timeline for the offer letter?\n\nThank you!',
  },
  {
    label: 'Offer Letter Ready',
    subject: 'Congratulations: Offer Letter Available in Portal',
    body: 'Hello,\n\nGreat news! The offer letter for this application has been issued and attached to your portal. Please review the tuition deposit deadline and let us know if you have any questions.\n\nBest regards,\nStudyBuddy Admissions',
  },
];

export default function MailboxPage() {
  const user = tokenStorage.getUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedAppId = searchParams.get('appId') || '';

  const { data, isLoading } = useMailbox();
  const markReadMutation = useMarkThreadRead();

  const threads = data?.threads || [];
  const applications = data?.applications || [];

  const [folder, setFolder] = useState('inbox'); // 'inbox' | 'sent'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState(requestedAppId);
  const [composeOpen, setComposeOpen] = useState(false);

  // Compose Modal State
  const [composeAppId, setComposeAppId] = useState(requestedAppId || '');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeFileUrl, setComposeFileUrl] = useState('');

  // Reply State
  const [replyText, setReplyText] = useState('');
  const [replyFileUrl, setReplyFileUrl] = useState('');

  const activeThreadAppId = selectedAppId || threads[0]?.application || '';
  const sendReplyMutation = useSendMessage(activeThreadAppId);
  const sendComposeMutation = useSendMessage(composeAppId);

  useEffect(() => {
    if (requestedAppId) {
      setSelectedAppId(requestedAppId);
      const exists = threads.some((t) => String(t.application) === String(requestedAppId));
      if (!exists && !isLoading) {
        setComposeAppId(requestedAppId);
        setComposeOpen(true);
      }
    }
  }, [requestedAppId, threads, isLoading]);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      const lastMsg = t.messages?.[t.messages.length - 1];
      if (folder === 'sent' && String(lastMsg?.sender?._id) !== String(user?._id)) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const hay = `${t.subject || ''} ${t.applicationData?.student?.fullName || ''} ${
          t.applicationData?.university?.name || ''
        } ${lastMsg?.text || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [threads, folder, searchQuery, user?._id]);

  const activeThread = useMemo(
    () => threads.find((t) => String(t.application) === String(activeThreadAppId)) || null,
    [threads, activeThreadAppId]
  );

  const unreadCount = useMemo(
    () => threads.filter((t) => t.isUnread).length,
    [threads]
  );

  const handleSelectThread = (t) => {
    setSelectedAppId(String(t.application));
    setSearchParams({ appId: String(t.application) });
    if (t.isUnread) {
      markReadMutation.mutate(String(t.application));
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThreadAppId) return;
    await sendReplyMutation.mutateAsync({
      text: replyText.trim(),
      fileUrl: replyFileUrl.trim() || undefined,
    });
    setReplyText('');
    setReplyFileUrl('');
  };

  const handleComposeSubmit = async (e) => {
    e.preventDefault();
    if (!composeAppId || !composeBody.trim()) return;
    await sendComposeMutation.mutateAsync({
      subject: composeSubject.trim() || 'Application Update',
      text: composeBody.trim(),
      fileUrl: composeFileUrl.trim() || undefined,
    });
    setSelectedAppId(composeAppId);
    setComposeOpen(false);
    setComposeSubject('');
    setComposeBody('');
    setComposeFileUrl('');
  };

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-4">
        <div>
          <Link
            to={getDashboardRoute(user?.role)}
            className="inline-flex items-center gap-1.5 text-xs font-jakarta font-bold text-brand-primary hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="font-jakarta font-extrabold text-2xl sm:text-3xl text-brand-primary flex items-center gap-2.5">
            <Mail className="w-7 h-7 text-brand-accent" />
            StudyBuddy Email Mailbox
          </h1>
          <p className="font-satoshi text-xs text-brand-muted mt-0.5">
            Direct email inbox between Students, Agents, Universities &amp; Super Admin (No SMS)
          </p>
        </div>

        <GlassButton
          variant="secondary"
          onClick={() => {
            setComposeAppId(activeThreadAppId || applications[0]?._id || '');
            setComposeOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Compose Email
        </GlassButton>
      </div>

      {/* Gmail-Style 3-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_340px_1fr] gap-4 min-h-[580px]">
        {/* Left Folders Sidebar */}
        <GlassCard className="p-4 space-y-2 h-fit lg:h-full">
          <button
            type="button"
            onClick={() => setFolder('inbox')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg font-jakarta font-bold text-sm cursor-pointer ${
              folder === 'inbox'
                ? 'bg-brand-primary text-white'
                : 'text-brand-text hover:bg-brand-bgSubtle'
            }`}
          >
            <span className="flex items-center gap-2">
              <Inbox className="w-4 h-4" /> Inbox
            </span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-ink text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setFolder('sent')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg font-jakarta font-bold text-sm cursor-pointer ${
              folder === 'sent'
                ? 'bg-brand-primary text-white'
                : 'text-brand-text hover:bg-brand-bgSubtle'
            }`}
          >
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4" /> Sent
            </span>
          </button>

          <div className="pt-4 border-t border-brand-border">
            <p className="font-jakarta font-bold text-[11px] uppercase text-brand-muted mb-2">
              Active Applications ({applications.length})
            </p>
            <p className="font-satoshi text-xs text-brand-muted">
              Click Compose Email to start an email thread on any application.
            </p>
          </div>
        </GlassCard>

        {/* Middle Thread List */}
        <GlassCard className="p-0 overflow-hidden flex flex-col">
          <div className="p-3 border-b border-brand-border bg-brand-bgSubtle">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search mail by subject, student, university..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 bg-white border border-brand-border rounded-lg font-satoshi text-xs outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="divide-y divide-brand-border overflow-y-auto flex-1 max-h-[540px]">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-brand-muted">Loading mailbox...</div>
            ) : filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-xs text-brand-muted space-y-2">
                <Mail className="w-8 h-8 mx-auto opacity-40" />
                <p>No emails in this folder yet.</p>
              </div>
            ) : (
              filteredThreads.map((t) => {
                const last = t.messages?.[t.messages.length - 1];
                const isSelected = String(t.application) === String(activeThreadAppId);
                return (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => handleSelectThread(t)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-brand-primary/10'
                        : t.isUnread
                        ? 'bg-amber-50/90 ring-1 ring-inset ring-amber-300'
                        : 'hover:bg-brand-bgSubtle/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-jakarta font-bold text-xs text-brand-text truncate flex items-center gap-1.5">
                        {t.isUnread && (
                          <span className="px-1.5 py-0.5 rounded bg-brand-primary text-white font-mono text-[9px] uppercase">
                            Unread
                          </span>
                        )}
                        {t.applicationData?.student?.fullName || 'Application'}
                      </span>
                      <span className="text-[10px] font-mono text-brand-muted shrink-0">
                        {last?.sentAt ? new Date(last.sentAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <div className="font-jakarta font-semibold text-xs text-brand-primary truncate mt-1">
                      {t.subject || `${t.applicationData?.university?.name || 'University'} — Application Mail`}
                    </div>
                    <div className="font-satoshi text-xs text-brand-muted truncate mt-0.5">
                      {last?.text}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </GlassCard>

        {/* Right Reading & Reply Pane */}
        <GlassCard className="p-0 overflow-hidden flex flex-col">
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-brand-muted">
              <Mail className="w-12 h-12 opacity-30 mb-3" />
              <p className="font-jakarta font-bold text-base text-brand-text">Select an email to read</p>
              <p className="font-satoshi text-xs mt-1 max-w-sm">
                View document requests, offer notifications, or status queries — or click Compose Email to send a new message.
              </p>
            </div>
          ) : (
            <>
              <div className="p-5 border-b border-brand-border bg-brand-bgSubtle flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-jakarta font-extrabold text-lg text-brand-text">
                    {activeThread.subject ||
                      `${activeThread.applicationData?.university?.name || 'Application'} — Communication`}
                  </h2>
                  <p className="font-satoshi text-xs text-brand-muted mt-0.5">
                    Student: <strong>{activeThread.applicationData?.student?.fullName}</strong> •{' '}
                    {activeThread.applicationData?.university?.name} ({activeThread.applicationData?.course?.name})
                  </p>
                </div>
                {activeThread.applicationData?.status && (
                  <StatusBadge status={activeThread.applicationData.status} />
                )}
              </div>

              <div className="p-5 space-y-4 overflow-y-auto flex-1 max-h-[380px]">
                {activeThread.messages?.map((m, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-brand-border bg-white space-y-2">
                    <div className="flex items-center justify-between gap-2 border-b border-brand-border/60 pb-2">
                      <div className="font-jakarta font-bold text-xs text-brand-text">
                        {m.sender?.fullName || m.sender?.agencyName || m.sender?.email || 'User'}{' '}
                        <span className="ml-1.5 px-2 py-0.5 rounded bg-brand-bgSubtle text-[10px] uppercase font-mono text-brand-primary">
                          {m.sender?.role || 'member'}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-brand-muted">
                        {m.sentAt ? new Date(m.sentAt).toLocaleString() : ''}
                      </span>
                    </div>
                    <p className="font-satoshi text-sm text-brand-text whitespace-pre-wrap leading-relaxed">
                      {m.text}
                    </p>
                    {m.fileUrl && (
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-jakarta font-semibold text-brand-primary hover:underline"
                      >
                        <Paperclip className="w-3.5 h-3.5" /> Attachment
                      </a>
                    )}
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSendReply} className="p-4 border-t border-brand-border bg-brand-bgSubtle space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {EMAIL_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setReplyText(tpl.body)}
                      className="px-2.5 py-1 rounded bg-white border border-brand-border text-[11px] font-jakarta font-semibold text-brand-primary hover:bg-brand-primary/5 cursor-pointer"
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Write your email reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full p-3 bg-white border border-brand-border rounded-lg font-satoshi text-sm outline-none focus:border-brand-primary"
                />
                <div className="flex flex-col sm:flex-row gap-2 justify-between">
                  <input
                    type="url"
                    placeholder="Optional attachment URL (Google Drive / PDF)"
                    value={replyFileUrl}
                    onChange={(e) => setReplyFileUrl(e.target.value)}
                    className="flex-1 h-9 px-3 bg-white border border-brand-border rounded-lg font-satoshi text-xs outline-none focus:border-brand-primary"
                  />
                  <GlassButton type="submit" variant="primary" size="sm" disabled={sendReplyMutation.isPending}>
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    {sendReplyMutation.isPending ? 'Sending...' : 'Send Email Reply'}
                  </GlassButton>
                </div>
              </form>
            </>
          )}
        </GlassCard>
      </div>

      {/* Compose New Email Modal */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-[#FCFDFB] border border-brand-border rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-brand-primary text-white">
              <h3 className="font-jakarta font-bold text-lg flex items-center gap-2">
                <Mail className="w-5 h-5 text-brand-accent" /> Compose New Email
              </h3>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="p-2 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleComposeSubmit} className="p-6 space-y-4 font-satoshi text-sm">
              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">
                  Application / Recipient Thread *
                </label>
                <select
                  required
                  value={composeAppId}
                  onChange={(e) => setComposeAppId(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                >
                  <option value="">Select application...</option>
                  {applications.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.student?.fullName} — {a.university?.name} ({a.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {EMAIL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setComposeSubject(tpl.subject);
                      setComposeBody(tpl.body);
                    }}
                    className="px-2.5 py-1 rounded bg-brand-bgSubtle border border-brand-border text-[11px] font-jakarta font-semibold text-brand-primary hover:bg-brand-primary/10 cursor-pointer"
                  >
                    Use: {tpl.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Subject *</label>
                <input
                  required
                  placeholder="e.g. Missing Documents: Passport Copy"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">Message *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Write your email message..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full p-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-brand-muted block mb-1">
                  Attachment URL (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={composeFileUrl}
                  onChange={(e) => setComposeFileUrl(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-lg text-sm outline-none focus:border-brand-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <GlassButton type="button" variant="outline" onClick={() => setComposeOpen(false)}>
                  Cancel
                </GlassButton>
                <GlassButton type="submit" variant="primary" disabled={sendComposeMutation.isPending}>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  {sendComposeMutation.isPending ? 'Sending...' : 'Send Email'}
                </GlassButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
