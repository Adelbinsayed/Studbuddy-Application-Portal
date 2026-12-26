import React from 'react';

/**
 * Reusable Surface Container Component
 * Supports 'glass' (default), 'solid-primary' (high-contrast brand blue), and 'subtle'.
 */
export default function GlassCard({ children, className = '', variant = 'glass', hoverEffect = false, ...props }) {
  const variantClasses = {
    glass: 'glass-panel',
    'solid-primary': 'bg-brand-primary text-white rounded-2xl border border-brand-primary/20 shadow-xl',
    subtle: 'bg-brand-bgSubtle rounded-2xl border border-brand-border shadow-sm',
  };

  return (
    <div
      className={`${variantClasses[variant] || variantClasses.glass} p-6 transition-all duration-200 ${
        hoverEffect ? 'hover:-translate-y-1 hover:shadow-lg' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
