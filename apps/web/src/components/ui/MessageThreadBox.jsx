import React, { useState } from 'react';
import { Send, MessageSquare, User, ShieldCheck } from 'lucide-react';
import GlassCard from './GlassCard';
import GlassButton from './GlassButton';
import { useMessageThread, useSendMessage } from '../../shared/api/useMessages';
import { tokenStorage } from '../../lib/tokenStorage';

export default function MessageThreadBox({ applicationId }) {
  const currentUser = tokenStorage.getUser();
  const { data: thread, isLoading } = useMessageThread(applicationId);
  const sendMsgMutation = useSendMessage(applicationId);

  const [text, setText] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      await sendMsgMutation.mutateAsync({ text });
      setText('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message.');
    }
  };

  const messages = thread?.messages || [];

  return (
    <GlassCard className="p-6 border-brand-primary/20 space-y-4">
      <div className="flex items-center justify-between border-b border-brand-border pb-3">
        <h4 className="font-jakarta font-bold text-base text-brand-primary flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Application Communication Thread
        </h4>
        <span className="text-xs font-satoshi text-brand-muted">Direct Channel</span>
      </div>

      {/* Messages Container */}
      <div className="h-64 overflow-y-auto space-y-3 p-3 bg-brand-bgSubtle rounded-lg border border-brand-border">
        {isLoading ? (
          <div className="text-xs font-satoshi text-brand-muted text-center py-8">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-xs font-satoshi text-brand-muted text-center py-12">
            No messages posted yet. Use the composer below to start a conversation.
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = String(msg.sender?._id || msg.sender) === String(currentUser?._id);
            const role = msg.sender?.role || 'User';

            return (
              <div
                key={idx}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-satoshi text-brand-muted mb-1 px-1">
                  <span className="font-semibold text-brand-text">{msg.sender?.fullName || 'User'}</span>
                  <span className="uppercase text-[10px] px-1.5 py-0.2 rounded bg-brand-primary/10 text-brand-primary font-bold">
                    {role}
                  </span>
                </div>
                <div
                  className={`max-w-[80%] p-3 rounded-xl text-xs font-satoshi shadow-xs leading-relaxed ${
                    isMe
                      ? 'bg-brand-primary text-white rounded-tr-none'
                      : 'bg-white text-brand-text border border-brand-border rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-1">
                  {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Message Composer */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          placeholder="Type your message here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 h-[44px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-xs text-brand-text focus:border-brand-primary outline-none"
        />
        <GlassButton type="submit" variant="primary" size="sm" disabled={sendMsgMutation.isPending}>
          <Send className="w-4 h-4 mr-1" />
          Send
        </GlassButton>
      </form>
    </GlassCard>
  );
}
