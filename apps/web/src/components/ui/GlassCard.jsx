import React from 'react';

/**
 * Reusable Glassmorphism Container Component
 * Adheres to brand tokens and glass discipline rules.
 */
export default function GlassCard({ children, className = '', hoverEffect = false, ...props }) {
  return (
    <div
      className={`glass-panel p-6 transition-all duration-200 ${
        hoverEffect ? 'hover:-translate-y-1 hover:shadow-lg' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
