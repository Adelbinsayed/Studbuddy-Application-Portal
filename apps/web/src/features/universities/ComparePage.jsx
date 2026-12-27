import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2, CheckCircle2, XCircle, Scale } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import EmptyState from '../../components/ui/EmptyState';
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
    <div className="min-h-screen bg-[#FCFDFB] py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-brand-border pb-4">
        <div>
          <Link to={ROUTES.UNIVERSITIES} className="inline-flex items-center gap-1.5 text-xs font-satoshi text-brand-primary hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to University Search
          </Link>
          <h1 className="font-jakarta font-extrabold text-3xl text-brand-primary flex items-center gap-2">
            <Scale className="w-7 h-7 text-brand-accent" />
            Compare Universities ({items.length}/4)
          </h1>
        </div>
        {items.length > 0 && (
          <GlassButton
            variant="outline"
            size="sm"
            onClick={() => {
              localStorage.removeItem(COMPARE_KEY);
              setItems([]);
              window.dispatchEvent(new Event('compare-updated'));
            }}
          >
            Clear All
          </GlassButton>
        )}
      </div>

      {items.length === 0 ? (
        <GlassCard className="p-8">
          <EmptyState
            icon={Scale}
            title="No Universities Selected to Compare"
            description="Click the Compare button on up to 4 university cards in the catalog to view a side-by-side comparison."
            action={
              <Link to={ROUTES.UNIVERSITIES}>
                <GlassButton variant="primary" size="sm">Browse Universities</GlassButton>
              </Link>
            }
          />
        </GlassCard>
      ) : (
        <GlassCard className="p-0 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-satoshi text-sm">
              <thead className="bg-brand-bgSubtle border-b border-brand-border">
                <tr>
                  <th className="p-4 font-jakarta font-bold text-xs text-brand-primary uppercase w-48">Metric</th>
                  {items.map((uni) => (
                    <th key={uni._id} className="p-4 min-w-[220px] align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link to={ROUTES.UNIVERSITY_DETAIL(uni._id)} className="font-jakarta font-bold text-base text-brand-primary hover:underline">
                            {uni.name}
                          </Link>
                          <div className="text-xs text-brand-muted font-normal">{uni.city}, {uni.country}</div>
                        </div>
                        <button
                          onClick={() => handleRemove(uni._id)}
                          aria-label={`Remove ${uni.name}`}
                          className="p-1.5 text-brand-muted hover:text-brand-alert rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Institution Type</td>
                  {items.map((u) => <td key={u._id} className="p-4 font-semibold">{u.institutionType || 'Public'}</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Starting Tuition / yr</td>
                  {items.map((u) => {
                    const minT = u.courses?.length ? Math.min(...u.courses.map((c) => c.tuitionPerYear)) : 0;
                    return <td key={u._id} className="p-4 font-bold text-brand-primary">{formatBDT(minT)}</td>;
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Living Cost / mo</td>
                  {items.map((u) => <td key={u._id} className="p-4">{formatBDT(u.livingCostEstimateMonthly)}/mo</td>)}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Est. Annual Total</td>
                  {items.map((u) => {
                    const minT = u.courses?.length ? Math.min(...u.courses.map((c) => c.tuitionPerYear)) : 0;
                    const total = minT + (u.livingCostEstimateMonthly || 0) * 12;
                    return <td key={u._id} className="p-4 font-bold text-emerald-700">{formatBDT(total)}/yr</td>;
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Application Fee</td>
                  {items.map((u) => (
                    <td key={u._id} className="p-4">
                      {u.applicationFeeBDT === 0 ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">Free (৳0)</span>
                      ) : (
                        formatBDT(u.applicationFeeBDT)
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Min IELTS / GPA</td>
                  {items.map((u) => {
                    const c = u.courses?.[0];
                    return (
                      <td key={u._id} className="p-4 text-xs">
                        IELTS <strong>{c?.requirements?.minEnglishScore ?? 6.0}</strong> • GPA <strong>{c?.requirements?.minGpa ?? 2.8}</strong>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Post-Study Work</td>
                  {items.map((u) => (
                    <td key={u._id} className="p-4">
                      {u.postStudyWorkAvailable !== false ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold"><CheckCircle2 className="w-4 h-4" /> Available</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-brand-muted text-xs"><XCircle className="w-4 h-4" /> Limited</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-brand-muted">Scholarships</td>
                  {items.map((u) => (
                    <td key={u._id} className="p-4 text-xs">
                      {u.scholarships?.length ? u.scholarships[0].amountRange : 'Merit-based'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
