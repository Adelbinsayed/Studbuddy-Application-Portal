import React, { useState } from 'react';
import { X, BookOpen, Save } from 'lucide-react';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import { useCreateCourse } from '../../shared/api/useAdminCatalog';
import { formatBDT } from '../../shared/utils';

export default function AddCourseModal({ university, onClose, onSuccess }) {
  const createCourseMutation = useCreateCourse();

  const [formData, setFormData] = useState({
    name: '',
    level: 'Bachelor',
    durationMonths: '36',
    tuitionPerYear: '450000',
    minGpa: '3.0',
    minEnglishScore: '6.5',
    intakes: 'January 2026, September 2026',
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name.trim()) {
      setError('Course program name is required.');
      return;
    }

    try {
      const payload = {
        university: university._id,
        name: formData.name,
        level: formData.level,
        durationMonths: Number(formData.durationMonths) || 36,
        tuitionPerYear: Number(formData.tuitionPerYear) || 450000,
        currency: 'BDT',
        intakes: formData.intakes.split(',').map((s) => s.trim()),
        requirements: {
          minGpa: Number(formData.minGpa) || 3.0,
          gpaScale: 4.0,
          englishTest: 'IELTS',
          minEnglishScore: Number(formData.minEnglishScore) || 6.5,
        },
      };

      await createCourseMutation.mutateAsync(payload);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add course.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="w-full max-w-lg bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border my-8">
        
        {/* Header */}
        <div className="p-6 bg-brand-primary text-brand-surface flex items-center justify-between">
          <div>
            <span className="text-xs font-jakarta font-bold text-brand-accent uppercase tracking-wider">
              {university?.name}
            </span>
            <h3 className="font-jakarta font-extrabold text-2xl text-white flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              Add Course Program
            </h3>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:text-white rounded-md min-h-[44px] min-w-[44px]">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 font-satoshi text-xs text-brand-text">
          
          {error && (
            <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded font-semibold">
              {error}
            </div>
          )}

          <GlassInput
            label="Course Program Name"
            placeholder="e.g. BSc in Cybersecurity & Cloud Computing"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-brand-text mb-1.5 uppercase">Academic Level *</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className="w-full h-10 px-3 bg-white border border-brand-border rounded text-sm text-brand-text"
              >
                <option value="Bachelor">Bachelor Degree</option>
                <option value="Master">Master Degree</option>
                <option value="Diploma">Diploma</option>
                <option value="Foundation">Foundation</option>
                <option value="PHD">PhD</option>
              </select>
            </div>

            <GlassInput
              label="Duration (Months)"
              type="number"
              name="durationMonths"
              value={formData.durationMonths}
              onChange={handleChange}
              required
            />
          </div>

          <GlassInput
            label="Tuition Fee per Year (BDT) *"
            type="number"
            name="tuitionPerYear"
            value={formData.tuitionPerYear}
            onChange={handleChange}
            helperText={`Formatted: ${formatBDT(Number(formData.tuitionPerYear))}/year`}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassInput
              label="Minimum GPA (4.0 Scale) *"
              type="number"
              step="0.1"
              name="minGpa"
              value={formData.minGpa}
              onChange={handleChange}
              required
            />

            <GlassInput
              label="Minimum IELTS Score *"
              type="number"
              step="0.5"
              name="minEnglishScore"
              value={formData.minEnglishScore}
              onChange={handleChange}
              required
            />
          </div>

          <GlassInput
            label="Intake Seasons (Comma Separated) *"
            placeholder="January 2026, September 2026"
            name="intakes"
            value={formData.intakes}
            onChange={handleChange}
            required
          />

          <div className="pt-4 flex justify-end gap-3 border-t border-brand-border">
            <GlassButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="secondary" disabled={createCourseMutation.isPending}>
              <Save className="w-4 h-4 mr-2" />
              {createCourseMutation.isPending ? 'Saving...' : 'Add Course Program'}
            </GlassButton>
          </div>

        </form>
      </div>
    </div>
  );
}
