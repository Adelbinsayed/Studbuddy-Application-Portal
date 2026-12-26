import React, { useId } from 'react';

/**
 * Reusable Form Input Component
 * Adheres to 48px height, brand border, label formatting, and accessibility guidelines.
 */
export default function GlassInput({
  label,
  type = 'text',
  error,
  helperText,
  className = '',
  required = false,
  ...props
}) {
  const id = useId();

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-satoshi font-medium text-sm text-brand-text flex items-center gap-1">
          {label}
          {required && <span className="text-brand-alert">*</span>}
        </label>
      )}
      <input
        id={id}
        type={type}
        required={required}
        className={`h-[48px] px-4 bg-brand-surface border-[1.5px] border-brand-border rounded-md font-satoshi text-brand-text placeholder:text-brand-muted/60 transition-all duration-150 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 outline-none ${
          error ? 'border-brand-alert focus:border-brand-alert focus:ring-brand-alert/15' : ''
        } ${className}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-brand-alert font-medium">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p id={`${id}-helper`} className="text-xs text-brand-muted">
          {helperText}
        </p>
      )}
    </div>
  );
}
