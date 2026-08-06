import React from 'react';

/**
 * Reusable Button Component following StudyBuddy Button Hierarchy
 * Supports primary, secondary, outline, ghost, and urgent variants.
 * Guarantees min-h-[44px] touch target for mobile usability.
 */
export default function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-jakarta font-semibold rounded-md transition-all duration-200 min-h-[44px] touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';

  const variants = {
    primary:
      'bg-brand-primary text-brand-surface hover:bg-brand-primary-hover shadow-sm hover:shadow-md',
    secondary:
      'bg-brand-accent text-brand-text font-bold hover:bg-brand-accent-hover shadow-sm hover:shadow-md hover:-translate-y-0.5',
    outline:
      'bg-transparent border-2 border-brand-primary text-brand-primary hover:bg-brand-primary/10',
    urgent:
      'bg-brand-alert text-brand-surface font-bold hover:brightness-110 shadow-sm hover:shadow-md',
    ghost:
      'bg-transparent text-brand-primary hover:bg-brand-primary/5 hover:underline',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base font-bold',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
