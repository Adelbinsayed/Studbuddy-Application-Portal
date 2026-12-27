import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, ChevronLeft, Save, GraduationCap, Award, DollarSign, Globe2, User } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import { useStudentProfile, useUpdateProfile } from '../../shared/api/useStudents';
import { ACADEMIC_LEVELS, ENGLISH_TESTS, DESTINATIONS, formatBDT } from '../../shared/utils';

export default function StudentProfileWizard({ onComplete }) {
  const { data: profile, isLoading } = useStudentProfile();
  const updateProfileMutation = useUpdateProfile();

  const [currentStep, setCurrentStep] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Wizard Form State
  const [personal, setPersonal] = useState({
    fullName: '',
    phone: '',
    dob: '',
    gender: 'Male',
    maritalStatus: 'Unmarried',
    passportNumber: '',
    presentAddress: '',
  });
  const [academic, setAcademic] = useState({
    level: 'HSC',
    institution: '',
    gpa: '',
    scale: '5.0',
    graduationYear: '2024',
  });

  const [englishTest, setEnglishTest] = useState({
    type: 'IELTS',
    score: '6.5',
  });

  const [financials, setFinancials] = useState({
    sponsorType: 'family',
    proofOfFundsAmount: '1500000',
  });

  const [preferences, setPreferences] = useState({
    countries: ['Malaysia'],
    intake: 'September 2026',
  });

  // Pre-fill existing profile data if available
  useEffect(() => {
    if (profile) {
      setPersonal({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        dob: profile.dob || '',
        gender: profile.gender || 'Male',
        maritalStatus: profile.maritalStatus || 'Unmarried',
        passportNumber: profile.passportNumber || '',
        presentAddress: profile.presentAddress || '',
      });
      if (profile.academicHistory && profile.academicHistory.length > 0) {
        const last = profile.academicHistory[profile.academicHistory.length - 1];
        setAcademic({
          level: last.level || 'HSC',
          institution: last.institution || '',
          gpa: String(last.gpa || ''),
          scale: String(last.scale || '5.0'),
          graduationYear: String(last.graduationYear || '2024'),
        });
      }
      if (profile.englishTest) {
        setEnglishTest({
          type: profile.englishTest.type || 'IELTS',
          score: String(profile.englishTest.score || '6.5'),
        });
      }
      if (profile.financials) {
        setFinancials({
          sponsorType: profile.financials.sponsorType || 'family',
          proofOfFundsAmount: String(profile.financials.proofOfFundsAmount || '1500000'),
        });
      }
      if (profile.preferences) {
        setPreferences({
          countries: profile.preferences.countries || ['Malaysia'],
          intake: profile.preferences.intake || 'September 2026',
        });
      }
    }
  }, [profile]);

  // Calculate completion percentage
  const calculateCompletion = () => {
    let completed = 0;
    if (personal.fullName && personal.phone && personal.passportNumber && personal.presentAddress) completed += 25;
    if (academic.institution && academic.gpa) completed += 25;
    if (englishTest.score) completed += 20;
    if (financials.proofOfFundsAmount) completed += 15;
    if (preferences.countries.length > 0) completed += 15;
    return completed;
  };

  const handleSaveStep = async () => {
    setSaveError('');
    try {
      let payload = {};
      if (currentStep === 0) {
        payload = {
          fullName: personal.fullName,
          phone: personal.phone,
          dob: personal.dob,
          gender: personal.gender,
          maritalStatus: personal.maritalStatus,
          passportNumber: personal.passportNumber,
          presentAddress: personal.presentAddress,
        };
      } else if (currentStep === 1) {
        const existingHistory = Array.isArray(profile?.academicHistory) ? profile.academicHistory.slice(1) : [];
        payload = {
          academicHistory: [
            {
              level: academic.level,
              institution: academic.institution,
              gpa: Number(academic.gpa) || 0,
              scale: Number(academic.scale) || 4.0,
              graduationYear: Number(academic.graduationYear) || 2024,
            },
            ...existingHistory,
          ],
        };
      } else if (currentStep === 2) {
        payload = {
          englishTest: {
            type: englishTest.type,
            score: Number(englishTest.score) || 0,
          },
        };
      } else if (currentStep === 3) {
        payload = {
          financials: {
            sponsorType: financials.sponsorType,
            proofOfFundsAmount: Number(financials.proofOfFundsAmount) || 0,
            currency: 'BDT',
          },
        };
      } else {
        payload = {
          preferences: {
            countries: preferences.countries,
            intake: preferences.intake,
          },
        };
      }

      await updateProfileMutation.mutateAsync(payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);

      if (currentStep < 4) {
        setCurrentStep(currentStep + 1);
      } else if (onComplete) {
        onComplete();
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to save profile step. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <GlassCard className="animate-pulse p-8 text-center">
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto mb-4" />
        <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
      </GlassCard>
    );
  }

  const completionPct = calculateCompletion();

  return (
    <GlassCard className="p-6 sm:p-10 max-w-2xl mx-auto shadow-xl space-y-8">
      
      {/* Wizard Header & Completion Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-jakarta font-extrabold text-2xl text-brand-primary">
            Student Eligibility Profile
          </h2>
          <span className="font-jakarta font-bold text-sm text-brand-primary">
            {completionPct}% Complete
          </span>
        </div>

        <div className="w-full bg-brand-bgSubtle h-3 rounded-pill overflow-hidden border border-brand-border">
          <div
            className="bg-gradient-to-r from-brand-primary to-brand-accent h-full transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Step Indicator Tabs */}
      <div className="grid grid-cols-5 gap-2 border-b border-brand-border pb-4">
        {[
          { step: 0, label: 'Personal', icon: User },
          { step: 1, label: 'Academic', icon: GraduationCap },
          { step: 2, label: 'English', icon: Award },
          { step: 3, label: 'Financials', icon: DollarSign },
          { step: 4, label: 'Preferences', icon: Globe2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.step}
              onClick={() => setCurrentStep(item.step)}
              className={`flex flex-col items-center py-2 rounded-md font-jakarta font-semibold text-xs transition-all min-h-[44px] ${
                currentStep === item.step
                  ? 'bg-brand-primary text-brand-surface shadow-sm'
                  : 'text-brand-muted hover:text-brand-text hover:bg-brand-bgSubtle'
              }`}
            >
              <Icon className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">S{item.step}</span>
            </button>
          );
        })}
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-md text-xs font-satoshi font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Step data saved successfully!
        </div>
      )}

      {/* STEP 0: PERSONAL & PASSPORT DETAILS (Matches Agent Lead Form) */}
      {currentStep === 0 && (
        <div className="space-y-4">
          <h3 className="font-jakarta font-bold text-lg text-brand-text flex items-center gap-2">
            <User className="w-5 h-5 text-brand-primary" />
            Step 1: Personal, Passport &amp; Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GlassInput
              label="Full Name *"
              value={personal.fullName}
              onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })}
              required
            />
            <GlassInput
              label="Mobile / Phone *"
              placeholder="+880 17..."
              value={personal.phone}
              onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
              required
            />
            <GlassInput
              label="Date of Birth"
              type="date"
              value={personal.dob}
              onChange={(e) => setPersonal({ ...personal, dob: e.target.value })}
            />
            <GlassInput
              label="Passport Number *"
              placeholder="e.g. A01234567"
              value={personal.passportNumber}
              onChange={(e) => setPersonal({ ...personal, passportNumber: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">Gender</label>
              <select
                value={personal.gender}
                onChange={(e) => setPersonal({ ...personal, gender: e.target.value })}
                className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">Marital Status</label>
              <select
                value={personal.maritalStatus}
                onChange={(e) => setPersonal({ ...personal, maritalStatus: e.target.value })}
                className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
              >
                <option value="Unmarried">Unmarried</option>
                <option value="Married">Married</option>
              </select>
            </div>
          </div>
          <GlassInput
            label="Present Address *"
            placeholder="House, Road, Area, City"
            value={personal.presentAddress}
            onChange={(e) => setPersonal({ ...personal, presentAddress: e.target.value })}
            required
          />
        </div>
      )}

      {/* STEP 1: ACADEMIC HISTORY */}
      {currentStep === 1 && (
        <div className="space-y-5">
          <h3 className="font-jakarta font-bold text-lg text-brand-text flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-brand-primary" />
            Step 1: Latest Academic Qualification
          </h3>

          <div>
            <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">
              Qualification Level
            </label>
            <select
              value={academic.level}
              onChange={(e) => setAcademic({ ...academic, level: e.target.value })}
              className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
            >
              {ACADEMIC_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          <GlassInput
            label="Institution Name"
            placeholder="e.g. Dhaka College / Notre Dame College"
            value={academic.institution}
            onChange={(e) => setAcademic({ ...academic, institution: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <GlassInput
              label="Obtained GPA / CGPA"
              type="number"
              step="0.01"
              placeholder="e.g. 5.00 or 3.75"
              value={academic.gpa}
              onChange={(e) => setAcademic({ ...academic, gpa: e.target.value })}
              required
            />

            <div>
              <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">
                GPA Scale
              </label>
              <select
                value={academic.scale}
                onChange={(e) => setAcademic({ ...academic, scale: e.target.value })}
                className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
              >
                <option value="5.0">5.0 Scale (SSC/HSC)</option>
                <option value="4.0">4.0 Scale (University)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: ENGLISH TEST */}
      {currentStep === 2 && (
        <div className="space-y-5">
          <h3 className="font-jakarta font-bold text-lg text-brand-text flex items-center gap-2">
            <Award className="w-5 h-5 text-brand-primary" />
            Step 2: English Language Score
          </h3>

          <div>
            <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">
              Test Type
            </label>
            <select
              value={englishTest.type}
              onChange={(e) => setEnglishTest({ ...englishTest, type: e.target.value })}
              className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
            >
              {ENGLISH_TESTS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <GlassInput
            label="Overall Score / Band"
            type="number"
            step="0.5"
            placeholder="e.g. 6.5 or 7.0"
            value={englishTest.score}
            onChange={(e) => setEnglishTest({ ...englishTest, score: e.target.value })}
            required
            helperText="Universities use your overall band to determine direct entry vs pre-sessional English."
          />
        </div>
      )}

      {/* STEP 3: FINANCIAL PROOF */}
      {currentStep === 3 && (
        <div className="space-y-5">
          <h3 className="font-jakarta font-bold text-lg text-brand-text flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-brand-primary" />
            Step 3: Financial Proof & Sponsor
          </h3>

          <div>
            <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">
              Primary Sponsor Relationship
            </label>
            <select
              value={financials.sponsorType}
              onChange={(e) => setFinancials({ ...financials, sponsorType: e.target.value })}
              className="w-full h-[48px] px-4 bg-brand-surface border border-brand-border rounded-md font-satoshi text-brand-text"
            >
              <option value="family">Parents / Family Sponsor</option>
              <option value="self">Self Funded</option>
              <option value="scholarship">Govt / Uni Scholarship</option>
              <option value="loan">Bank Student Loan</option>
            </select>
          </div>

          <GlassInput
            label="Approximate Available Proof of Funds (BDT)"
            type="number"
            placeholder="e.g. 1500000 (15 Lac BDT)"
            value={financials.proofOfFundsAmount}
            onChange={(e) => setFinancials({ ...financials, proofOfFundsAmount: e.target.value })}
            helperText={financials.proofOfFundsAmount ? `Formatted: ${formatBDT(Number(financials.proofOfFundsAmount))}` : ''}
          />
        </div>
      )}

      {/* STEP 4: PREFERENCES */}
      {currentStep === 4 && (
        <div className="space-y-5">
          <h3 className="font-jakarta font-bold text-lg text-brand-text flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-brand-primary" />
            Step 4: Study Preferences
          </h3>

          <div>
            <label className="font-satoshi font-medium text-sm text-brand-text block mb-1.5">
              Target Destination Countries
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DESTINATIONS.map((country) => {
                const isSelected = preferences.countries.includes(country);
                return (
                  <button
                    key={country}
                    type="button"
                    onClick={() => {
                      const updated = isSelected
                        ? preferences.countries.filter((c) => c !== country)
                        : [...preferences.countries, country];
                      setPreferences({ ...preferences, countries: updated });
                    }}
                    className={`py-3 px-4 rounded-md font-satoshi text-xs font-semibold border transition-all text-left min-h-[44px] ${
                      isSelected
                        ? 'bg-brand-primary text-brand-surface border-brand-primary'
                        : 'bg-brand-surface text-brand-text border-brand-border hover:bg-brand-bgSubtle'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}{country}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wizard Footer Controls */}
      <div className="pt-6 border-t border-brand-border flex items-center justify-between gap-4">
        {currentStep > 0 ? (
          <GlassButton
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(currentStep - 1)}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </GlassButton>
        ) : (
          <div />
        )}

        <GlassButton
          type="button"
          variant="secondary"
          disabled={updateProfileMutation.isPending}
          onClick={handleSaveStep}
        >
          {updateProfileMutation.isPending
            ? 'Saving...'
            : currentStep === 4
            ? 'Complete & View Match'
            : 'Save & Continue'}
          <ChevronRight className="w-4 h-4 ml-1" />
        </GlassButton>
      </div>

    </GlassCard>
  );
}
