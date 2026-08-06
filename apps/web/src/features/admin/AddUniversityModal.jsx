import React, { useState } from 'react';
import { X, Building2, Save } from 'lucide-react';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import { useCreateUniversity } from '../../shared/api/useAdminCatalog';
import { DESTINATIONS, formatBDT } from '../../shared/utils';

export default function AddUniversityModal({ onClose, onSuccess }) {
  const createUniMutation = useCreateUniversity();

  const [formData, setFormData] = useState({
    name: '',
    country: 'Malaysia',
    city: '',
    description: '',
    livingCostEstimateMonthly: '35000',
    logoUrl: '/logo.png',
    studentSubmissionRoute: 'VIA_ADMIN',
    agentSubmissionRoute: 'VIA_ADMIN',
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        name: formData.name,
        country: formData.country,
        city: formData.city,
        description: formData.description,
        livingCostEstimateMonthly: Number(formData.livingCostEstimateMonthly) || 35000,
        logoUrl: formData.logoUrl,
        routing: {
          studentSubmissionRoute: formData.studentSubmissionRoute,
          agentSubmissionRoute: formData.agentSubmissionRoute,
        },
      };

      await createUniMutation.mutateAsync(payload);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add university.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-xl bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border my-8">
        
        {/* Header */}
        <div className="p-6 bg-brand-primary text-brand-surface flex items-center justify-between">
          <div>
            <span className="text-xs font-jakarta font-bold text-brand-accent uppercase tracking-wider">
              Catalog Management
            </span>
            <h3 className="font-jakarta font-extrabold text-2xl text-white flex items-center gap-2">
              <Building2 className="w-6 h-6" />
              Add New Partner University
            </h3>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:text-white rounded-md min-h-[44px] min-w-[44px]">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 font-satoshi text-xs text-brand-text">
          
          {error && (
            <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded font-semibold">
              {error}
            </div>
          )}

          <GlassInput
            label="University Name *"
            placeholder="e.g. Monash University Malaysia"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-brand-text mb-1.5 uppercase">Country *</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full h-10 px-3 bg-white border border-brand-border rounded text-sm text-brand-text"
              >
                {DESTINATIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <GlassInput
              label="City *"
              placeholder="e.g. Bandar Sunway"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block font-semibold text-brand-text mb-1.5 uppercase">University Overview & Description *</label>
            <textarea
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief summary of campus facilities, rankings, and popular study fields..."
              required
              className="w-full p-3 bg-white border border-brand-border rounded text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          <GlassInput
            label="Monthly Living Cost Estimate (BDT) *"
            type="number"
            name="livingCostEstimateMonthly"
            value={formData.livingCostEstimateMonthly}
            onChange={handleChange}
            helperText={`Formatted: ${formatBDT(Number(formData.livingCostEstimateMonthly))}/month`}
            required
          />

          {/* Gateway Routing Config */}
          <div className="p-4 bg-brand-bgSubtle rounded-xl border border-brand-border space-y-3">
            <h4 className="font-jakarta font-bold text-xs text-brand-primary uppercase">Application Gateway Routing</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-brand-text mb-1">Student Route</label>
                <select
                  name="studentSubmissionRoute"
                  value={formData.studentSubmissionRoute}
                  onChange={handleChange}
                  className="w-full h-9 px-2 bg-white border border-brand-border rounded text-xs"
                >
                  <option value="VIA_ADMIN">Via Admin Verification (Default)</option>
                  <option value="DIRECT_TO_UNIVERSITY">Direct to University</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-brand-text mb-1">Agent Route</label>
                <select
                  name="agentSubmissionRoute"
                  value={formData.agentSubmissionRoute}
                  onChange={handleChange}
                  className="w-full h-9 px-2 bg-white border border-brand-border rounded text-xs"
                >
                  <option value="VIA_ADMIN">Via Admin Verification (Default)</option>
                  <option value="DIRECT_TO_UNIVERSITY">Direct to University</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-brand-border">
            <GlassButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="secondary" disabled={createUniMutation.isPending}>
              <Save className="w-4 h-4 mr-2" />
              {createUniMutation.isPending ? 'Saving...' : 'Add University'}
            </GlassButton>
          </div>

        </form>
      </div>
    </div>
  );
}
