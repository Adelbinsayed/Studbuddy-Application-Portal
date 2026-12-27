import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

/**
 * Scroll-reveal wrapper using IntersectionObserver (.rv -> .rv-in).
 */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('rv-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`rv ${className}`} style={{ '--rv-delay': `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/**
 * Custom inline SVG brand mark: globe + dashed amber flight arc.
 */
export function Logo({ dark = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 group">
      <svg
        width="38"
        height="38"
        viewBox="0 0 44 44"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:rotate-[8deg]"
      >
        <circle cx="22" cy="22" r="14.5" stroke={dark ? '#f2f4ed' : '#0a1b22'} strokeWidth="2.2" />
        <ellipse cx="22" cy="22" rx="14.5" ry="6" stroke={dark ? '#f2f4ed' : '#0a1b22'} strokeWidth="1.4" opacity="0.55" />
        <line x1="22" y1="7.5" x2="22" y2="36.5" stroke={dark ? '#f2f4ed' : '#0a1b22'} strokeWidth="1.4" opacity="0.55" />
        <path d="M4 30 C 14 14, 30 8, 41 5" stroke="#f4b53f" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 5" />
        <path d="M41 5 L33.5 7.2 L38.4 12 Z" fill="#f4b53f" />
      </svg>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-display font-semibold text-[1.35rem] tracking-tight ${dark ? 'text-paper' : 'text-ink'}`}>
            Study<span className="italic text-brand-bright">Buddy</span>
          </span>
          <span className={`block font-mono text-[8.5px] tracking-[0.34em] uppercase mt-1 ${dark ? 'text-amber' : 'text-ink-faint'}`}>
            Gateway · Dhaka
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Passport stamp badge with double-ring border and slight rotation.
 */
export function Stamp({ children, tone = 'green', rotate = -6, className = '' }) {
  const color =
    tone === 'green' ? 'text-stamp' : tone === 'red' ? 'text-stampred' : 'text-amber-deep';
  return (
    <span
      className={`stamp ${color} ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, fontSize: '10.5px', fontWeight: 600 }}
    >
      {children}
    </span>
  );
}

/**
 * Decorative boarding-pass barcode SVG.
 */
export function Barcode({ className = '', bars = 34 }) {
  const widths = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2];
  let x = 0;
  return (
    <svg className={className} viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => {
        const w = widths[i % widths.length];
        const rect = <rect key={i} x={x} y={0} width={w} height={36} fill="currentColor" />;
        x += w + 1.6;
        return rect;
      })}
    </svg>
  );
}

export function MonoTag({ children, className = '' }) {
  return (
    <span className={`font-mono text-[10.5px] tracking-[0.18em] uppercase ${className}`}>
      {children}
    </span>
  );
}

export function SectionHead({ kicker, title, copy, dark = false, right }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
      <div className="max-w-2xl">
        <MonoTag className={dark ? 'text-amber' : 'text-brand'}>
          <span className="inline-block w-8 h-px bg-current align-middle mr-3 -mt-0.5" />
          {kicker}
        </MonoTag>
        <h2 className={`font-display font-semibold text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.08] tracking-tight mt-3 ${dark ? 'text-paper' : 'text-ink'}`}>
          {title}
        </h2>
        {copy && (
          <p className={`mt-4 text-[15px] leading-relaxed ${dark ? 'text-paper/65' : 'text-ink-soft'}`}>{copy}</p>
        )}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

/**
 * Animated SVG match score ring.
 */
export function MatchRing({ score, size = 74, dark = false }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;
  const color = score >= 75 ? 'var(--color-success)' : score >= 50 ? 'var(--color-accent-hover)' : 'var(--color-alert)';
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="6"
          stroke={dark ? 'rgba(242,244,237,0.14)' : 'rgba(10,27,34,0.1)'}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke={color}
          strokeDasharray={c}
          strokeDashoffset={off}
          className="ring-anim"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-semibold text-[18px] leading-none" style={{ color }}>{score}</span>
        <span className={`font-mono text-[8px] tracking-[0.2em] uppercase mt-0.5 ${dark ? 'text-paper/50' : 'text-ink-faint'}`}>match</span>
      </div>
    </div>
  );
}

/**
 * Hard-shadow Departure Hall CTA Button.
 */
export function DepartureButton({ variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const base =
    'inline-flex items-center justify-center gap-2 font-body font-bold tracking-wide select-none transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber active:translate-x-[2px] active:translate-y-[2px] cursor-pointer disabled:opacity-50 disabled:pointer-events-none';
  const sizes = {
    sm: 'text-[12.5px] px-4 h-9 rounded-[8px]',
    md: 'text-[13.5px] px-5 h-11 rounded-[9px]',
    lg: 'text-[15px] px-7 h-12 rounded-[10px]',
  };
  const variants = {
    primary: 'bg-amber text-ink border border-ink shadow-hard hover:shadow-none hover:-translate-y-[1px]',
    ink: 'bg-ink text-paper border border-ink hover:bg-navy',
    ghost: 'bg-transparent text-ink border border-ink/40 hover:border-ink hover:bg-ink/5',
    paper: 'bg-paper text-ink border border-ink shadow-hard hover:shadow-none',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/**
 * Full-bleed Amber Marquee Ticker.
 */
export function Ticker({ items = [] }) {
  const list = items.length > 0 ? items : [
    '75+ Partner Universities',
    '150+ Verified Programs',
    'Up to 50% Merit Scholarships',
    '100% Transparent Gateway',
    'Direct & Admin-Verified Routes',
    '7 Countries · Dhaka to World',
  ];
  const doubled = [...list, ...list];

  return (
    <div className="bg-amber border-y border-ink overflow-hidden py-3 select-none">
      <div className="flex w-max marquee-track">
        {doubled.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-6 px-6 font-mono text-[11.5px] font-bold tracking-[0.18em] uppercase text-ink whitespace-nowrap">
            <span>{item}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
              <path d="M2 16l20-8-9 10-2-7-9-3z" fill="#0a1b22" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

export function DepartureLinkButton({ to, variant = 'primary', size = 'md', className = '', children }) {
  const base =
    'inline-flex items-center justify-center gap-2 font-body font-bold tracking-wide select-none transition-all duration-200 hover:-translate-y-[1px] cursor-pointer';
  const sizes = {
    sm: 'text-[12.5px] px-4 h-9 rounded-[8px]',
    md: 'text-[13.5px] px-5 h-11 rounded-[9px]',
    lg: 'text-[15px] px-7 h-12 rounded-[10px]',
  };
  const variants = {
    primary: 'bg-amber text-ink border border-ink shadow-hard hover:shadow-none',
    ink: 'bg-ink text-paper border border-ink hover:bg-navy',
    ghost: 'bg-transparent text-ink border border-ink/40 hover:border-ink hover:bg-ink/5',
    paper: 'bg-paper text-ink border border-ink shadow-hard hover:shadow-none',
  };
  return (
    <Link to={to} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
