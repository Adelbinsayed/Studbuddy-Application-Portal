import React from 'react';

/**
 * Status Badge Component
 * Accessible (always text + color) pill badge using brand color tokens.
 */
export default function StatusBadge({ status, className = '' }) {
  const normalizedStatus = (status || '').toUpperCase();

  const statusConfig = {
    // Application statuses
    SUBMITTED: { label: 'Submitted', bg: 'bg-blue-100', text: 'text-brand-primary', border: 'border-blue-200' },
    UNDER_REVIEW: { label: 'Under Review', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
    DOCS_REQUESTED: { label: 'Docs Requested', bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200' },
    OFFER_RECEIVED: { label: 'Offer Received', bg: 'bg-brand-success/30', text: 'text-slate-900', border: 'border-brand-success' },
    ACCEPTED: { label: 'Accepted', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
    REJECTED: { label: 'Rejected', bg: 'bg-brand-alert/15', text: 'text-brand-alert', border: 'border-brand-alert/30' },
    VISA_STAGE: { label: 'Visa Stage', bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' },
    ENROLLED: { label: 'Enrolled 🎉', bg: 'bg-brand-accent/20', text: 'text-brand-text font-bold', border: 'border-brand-accent' },
    
    // Commission statuses
    PENDING: { label: 'Pending', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
    APPROVED: { label: 'Approved', bg: 'bg-blue-100', text: 'text-brand-primary', border: 'border-blue-200' },
    PAID: { label: 'Paid', bg: 'bg-brand-success/40', text: 'text-slate-900 font-bold', border: 'border-brand-success' },

    // Generic fallback
    ACTIVE: { label: 'Active', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
    SUSPENDED: { label: 'Suspended', bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200' },
  };

  const config = statusConfig[normalizedStatus] || {
    label: status || 'Unknown',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-200',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-pill text-xs font-jakarta font-semibold border ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      {config.label}
    </span>
  );
}
