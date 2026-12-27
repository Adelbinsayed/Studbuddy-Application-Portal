import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2, CheckCircle2, XCircle, Scale } from 'lucide-react';
import { Barcode, DepartureButton, DepartureLinkButton, MonoTag, Reveal, Stamp } from '../../components/ui/DepartureAtoms';
import { formatBDT } from '../../shared/utils';
import { ROUTES } from '../../lib/routes';

const COMPARE_KEY = 'studybuddy_compare_unis';

export function getCompareList() {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function toggleCompareUni(uni) {
  const list = getCompareList();
  const exists = list.some((u) => u._id === uni._id);
  const next = exists ? list.filter((u) => u._id !== uni._id) : list.length < 4 ? [...list, uni] : list;
  localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event('compare-updated'));
  return next;
}

/**
 * Side-by-Side University Comparison Page (/compare)
 * Compares up to 4 shortlisted universities across tuition, living cost, app fee, GPA/IELTS, and scholarships.
 */
export default function ComparePage() {
  const [items, setItems] = useState(getCompareList);

  useEffect(() => {
    const sync = () => setItems(getCompareList());
    window.addEventListener('compare-updated', sync);
    return () => window.removeEventListener('compare-updated', sync);
  }, []);

  const handleRemove = (id) => {
    const next = items.filter((u) => u._id !== id);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    setItems(next);
    window.dispatchEvent(new Event('compare-updated'));
  };

  return (
    <div className="min-h-screen bg-paper text-ink py-10 px-5">
      <div className="max-w-[1240px] mx-auto space-y-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
          <div>
            <Link
              to={ROUTES.UNIVERSITIES}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint hover:text-brand-primary mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to University Search
            </Link>
            <h1 className="font-display font-semibold text-[clamp(2rem,4vw,2.8rem)] leading-tight text-ink flex items-center gap-3">
              <Scale className="w-7 h-7 text-brand-primary" />
              Compare Universities <span className="font-mono text-lg text-ink-faint">({items.length}/4)</span>
            </h1>
          </div>
          {items.length > 0 && (
            <DepartureButton
              variant="ghost"
              size="sm"
              onClick={() => {
                localStorage.removeItem(COMPARE_KEY);
                setItems([]);
                window.dispatchEvent(new Event('compare-updated'));
              }}
            >
              Clear All
            </DepartureButton>
          )}
        </Reveal>

        {items.length === 0 ? (
          <div className="border border-dashed border-ink/30 rounded-[14px] p-14 text-center bg-paper">
            <Scale className="w-12 h-12 text-ink-faint mx-auto mb-3" />
            <p className="font-display font-semibold text-[1.6rem] text-ink">
              No Universities Selected to Compare
            </p>
            <p className="text-[13.5px] text-ink-soft mt-2 max-w-md mx-auto">
              Click the Compare button on up to 4 university cards in the catalog to view a side-by-side boarding comparison.
            </p>
            <div className="mt-6">
              <DepartureLinkButton to={ROUTES.UNIVERSITIES} variant="primary" size="md">
                Browse Universities →
              </DepartureLinkButton>
            </div>
          </div>
        ) : (
          <div className="bg-paper border border-ink rounded-[14px] shadow-ticket overflow-hidden">
            <div className="bg-ink text-paper px-5 py-3 flex items-center justify-between border-b border-ink">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-amber blink" />
                <MonoTag className="text-amber">SIDE-BY-SIDE MANIFEST</MonoTag>
              </div>
              <Barcode className="h-5 w-12 text-paper/60" bars={10} />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="bg-paper-warm border-b border-ink/15">
                  <tr>
                    <th className="p-4 font-mono text-[10.5px] tracking-[0.18em] text-ink-faint uppercase w-48">
                      Metric
                    </th>
                    {items.map((uni) => (
                      <th key={uni._id} className="p-4 min-w-[220px] align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={ROUTES.UNIVERSITY_DETAIL(uni._id)}
                              className="font-display font-semibold text-[1.1rem] text-brand-primary hover:underline leading-snug block"
                            >
                              {uni.name}
                            </Link>
                            <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-ink-faint mt-1">
                              {uni.city}, {uni.country}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(uni._id)}
                            aria-label={`Remove ${uni.name}`}
                            className="p-1.5 text-ink-faint hover:text-stampred rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Institution Type</td>
                    {items.map((u) => (
                      <td key={u._id} className="p-4 font-semibold text-ink">
                        {u.institutionType || 'Public'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Starting Tuition / yr</td>
                    {items.map((u) => {
                      const minT = u.courses?.length ? Math.min(...u.courses.map((c) => c.tuitionPerYear)) : 0;
                      return (
                        <td key={u._id} className="p-4 font-mono font-semibold text-brand-primary">
                          {formatBDT(minT)}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Living Cost / mo</td>
                    {items.map((u) => (
                      <td key={u._id} className="p-4 font-mono text-ink">
                        {formatBDT(u.livingCostEstimateMonthly)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Est. Annual Total</td>
                    {items.map((u) => {
                      const minT = u.courses?.length ? Math.min(...u.courses.map((c) => c.tuitionPerYear)) : 0;
                      const total = minT + (u.livingCostEstimateMonthly || 0) * 12;
                      return (
                        <td key={u._id} className="p-4 font-mono font-bold text-stamp">
                          {formatBDT(total)}/yr
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Application Fee</td>
                    {items.map((u) => (
                      <td key={u._id} className="p-4">
                        {u.applicationFeeBDT === 0 ? (
                          <Stamp tone="green" rotate={-2} className="!text-[9px] !px-2 !py-0.5">
                            Free (৳0)
                          </Stamp>
                        ) : (
                          <span className="font-mono font-semibold text-ink">{formatBDT(u.applicationFeeBDT)}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Min IELTS / GPA</td>
                    {items.map((u) => {
                      const c = u.courses?.[0];
                      return (
                        <td key={u._id} className="p-4 font-mono text-[12px] text-ink">
                          IELTS <strong>{c?.requirements?.minEnglishScore ?? 6.0}</strong> · GPA{' '}
                          <strong>{c?.requirements?.minGpa ?? 2.8}</strong>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Post-Study Work</td>
                    {items.map((u) => (
                      <td key={u._id} className="p-4">
                        {u.postStudyWorkAvailable !== false ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-stamp font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-faint">
                            <XCircle className="w-4 h-4" /> Limited
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-faint">Scholarships</td>
                    {items.map((u) => (
                      <td key={u._id} className="p-4 text-[12.5px] font-semibold text-ink-soft">
                        {u.scholarships?.length ? u.scholarships[0].amountRange : 'Merit-based'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
