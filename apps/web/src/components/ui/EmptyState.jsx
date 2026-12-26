import React from 'react';

/**
 * Reusable Empty State Component
 * Provides clear visual feedback and an optional call-to-action when a list or table has zero records.
 */
export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-jakarta font-bold text-lg text-brand-text mb-1">{title}</h3>
      {description && (
        <p className="font-satoshi text-sm text-brand-muted max-w-md mb-5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
