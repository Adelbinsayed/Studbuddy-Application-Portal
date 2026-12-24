import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Clock,
  DollarSign,
  CheckSquare,
  ArrowLeft,
  GraduationCap,
  Landmark,
  Stethoscope,
  PlaneTakeoff,
  AlertCircle,
  Building,
  CheckCircle2,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import { useGuidelines } from '../../shared/api/useUniversities';
import { ROUTES } from '../../lib/routes';
import { VISA_COUNTRIES } from '../../shared/utils';

export default function CountryGuidelinePage() {
  const { country = 'Malaysia' } = useParams();
  const navigate = useNavigate();
  const [checkedDocs, setCheckedDocs] = useState({});

  // Normalize current country param
  const activeCountryObj = VISA_COUNTRIES.find(
    (c) => c.code.toLowerCase() === country.toLowerCase() ||
           c.name.toLowerCase() === country.toLowerCase()
  ) || VISA_COUNTRIES[0];

  const { data: guideline, isLoading } = useGuidelines(activeCountryObj.code);

  const toggleDoc = (idx) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSelectCountry = (cCode) => {
    setCheckedDocs({});
    navigate(ROUTES.GUIDELINES(cCode));
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <GlassCard className="animate-pulse p-12 space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
        </GlassCard>
      </div>
    );
  }

  // Country-specific custom 5-step roadmap details
  const getCountrySteps = (cName) => {
    switch (cName.toLowerCase()) {
      case 'uk':
        return [
          {
            step: '01',
            title: 'Choose UK Course & Obtain Offer Letter',
            icon: GraduationCap,
            description: 'Apply to UK universities via StudyBuddy with your HSC/A-Level or Bachelor degree transcript and IELTS/PTE score card.',
            details: ['Receive Conditional / Unconditional Offer Letter', 'Check tuition deposit requirement (£1,000 - £4,000)', 'Verify ATAS requirement if applying for STEM fields'],
          },
          {
            step: '02',
            title: 'Pay Deposit & Receive Official CAS Letter',
            icon: Landmark,
            description: 'Pay your initial tuition deposit via an authorized Bangladeshi Bank Student File. The UK university will issue your CAS (Confirmation of Acceptance for Studies).',
            details: ['CAS statement contains your unique 14-digit reference number', 'Verify course start date and fee payments on CAS', 'Required for Student Visa filing'],
          },
          {
            step: '03',
            title: '28-Day Bank Statement Holding Rule',
            icon: DollarSign,
            description: 'UKVI requires living costs (£1,334/mo London or £1,023/mo Outer London) + remaining tuition fees held in a bank account for AT LEAST 28 consecutive days.',
            details: ['Account under student or parent name only', 'Bank statement must be dated within 31 days of visa submission', 'Prepare Bank Solvency Letter'],
          },
          {
            step: '04',
            title: 'IOM TB Test & VFS Biometrics Appointment',
            icon: Stethoscope,
            description: 'Complete mandatory Tuberculosis (TB) screening at IOM Dhaka or Sylhet. Pay NHS Immigration Health Surcharge (IHS) and submit biometrics at VFS Global.',
            details: ['IOM TB Test Certificate from Dhaka/Sylhet clinic', 'Pay IHS healthcare fee (£776/year)', 'Submit passport & biometrics at VFS Dhaka/Sylhet'],
          },
          {
            step: '05',
            title: 'Visa Issuance & Departure to UK',
            icon: PlaneTakeoff,
            description: 'Receive your 90-day vignette travel sticker in your passport. Fly to the UK and collect your BRP (Biometric Residence Permit) from local UK Post Office.',
            details: ['Receive passport with UK Student Visa vignette', 'Open Bank Student File for tuition transfer', 'Hostel booking & airport arrival support'],
          },
        ];

      case 'australia':
        return [
          {
            step: '01',
            title: 'University Offer & IELTS/PTE Requirement',
            icon: GraduationCap,
            description: 'Select an Australian university or TAFE institute. Submit HSC / Graduation certificates with IELTS (Min 6.0 - 6.5) or PTE Academic.',
            details: ['Receive Offer Letter from CRICOS accredited institution', 'Check tuition fee & deposit requirements', 'Prepare academic & employment history'],
          },
          {
            step: '02',
            title: 'Tuition Deposit & Confirmation of Enrolment (CoE)',
            icon: Landmark,
            description: 'Pay first semester tuition deposit and purchase OSHC (Overseas Student Health Cover) insurance. The university issues your official CoE document.',
            details: ['Official CoE code issued by Australian university', 'OSHC single/couple/family health policy', 'Required before submitting visa on ImmiAccount'],
          },
          {
            step: '03',
            title: 'Genuine Student (GS) & Financial Solvency Dossier',
            icon: DollarSign,
            description: 'Complete the Genuine Student (GS) assessment questions and demonstrate 1 year living expenses (AUD $29,710) + tuition fees in an approved bank account.',
            details: ['Bank statement held under student/parent name (AUD $30,000+ ~ ৳35-40 Lacs)', 'Proof of legal source of funds & income tax returns', 'Sponsor Affidavit of Support'],
          },
          {
            step: '04',
            title: 'Subclass 500 Visa Lodgement & Health Exam',
            icon: Stethoscope,
            description: 'Lodge your Subclass 500 Student Visa application online via Department of Home Affairs ImmiAccount. Complete medical checkup at panel clinic in Dhaka.',
            details: ['ImmiAccount online visa fee payment (AUD $1,600)', 'Medical checkup & chest X-Ray at designated Dhaka panel clinic', 'Police Clearance Certificate from BD Police'],
          },
          {
            step: '05',
            title: 'Visa Grant Notification & Travel to Australia',
            icon: PlaneTakeoff,
            description: 'Receive your digital Visa Grant Notification (Subclass 500). Book your flight to Sydney, Melbourne, Brisbane, or Perth with StudyBuddy airport greeting.',
            details: ['Electronic visa linked directly to your Bangladeshi passport', 'Bank Student File activation for AUD transfers', 'On-arrival student orientation support'],
          },
        ];

      case 'japan':
        return [
          {
            step: '01',
            title: 'University Application & Japanese Language Proof',
            icon: GraduationCap,
            description: 'Apply to Japanese Universities or Language Schools. Submit HSC/Bachelor transcripts and Japanese Language Certificate (NAT-TEST / JLPT N5 or 150 hours study certificate).',
            details: ['Receive Letter of Admission from Japanese institution', 'NAT-TEST / JLPT N5 Certificate', 'Academic transcripts translated to Japanese/English'],
          },
          {
            step: '02',
            title: 'Immigration Certificate of Eligibility (CoE)',
            icon: Landmark,
            description: 'Your university applies for your Certificate of Eligibility (CoE) directly at the Regional Immigration Bureau in Tokyo/Osaka, Japan.',
            details: ['CoE processing takes 2–3 months in Japan', 'Official CoE document dispatched to Bangladesh', 'Proof of legal status in Japan'],
          },
          {
            step: '03',
            title: 'Sponsor Financial Solvency & Tax Clearance',
            icon: DollarSign,
            description: 'Prepare financial sponsor documentation. Japanese Immigration requires a Bank Deposit Certificate (~৳18–25 Lacs) and 3 years Income Tax Returns of sponsor.',
            details: ['Bank Deposit Balance Certificate under sponsor name', '3 Years Income Tax Return & TIN Certificate of Sponsor', 'Kinship Certificate establishing sponsor relationship'],
          },
          {
            step: '04',
            title: 'Visa Application at Japanese Embassy in Dhaka',
            icon: Stethoscope,
            description: 'Submit physical passport with original CoE and financial dossier to the Embassy of Japan in Baridhara, Dhaka or VFS Global.',
            details: ['Embassy of Japan in Dhaka visa submission', 'No Embassy visa interview fee charged for Bangladeshi students', 'Processing takes 1–2 weeks'],
          },
          {
            step: '05',
            title: 'Landing in Japan & Residence Card Issuance',
            icon: PlaneTakeoff,
            description: 'Arrive at Narita, Haneda, or Kansai International Airport. Receive your 28-hour/week work permit & Student Residence Card (Zairyu Card) at airport customs.',
            details: ['Receive Zairyu Card (Residence Card) at airport immigration', 'Permission to work 28 hours/week part-time in Japan', 'University dormitory check-in'],
          },
        ];

      case 'china':
        return [
          {
            step: '01',
            title: 'University Application & CSC / University Scholarship',
            icon: GraduationCap,
            description: 'Apply to Chinese State Universities for English-medium MBBS, Engineering, or Business programs via StudyBuddy. Apply for CSC or Provincial Scholarships.',
            details: ['Receive Admission Notice from Chinese University', 'Apply for Chinese Government (CSC) or Presidential Scholarship', 'Attest academic transcripts at MOFA Dhaka'],
          },
          {
            step: '02',
            title: 'JW202 / JW201 State Visa Form Issuance',
            icon: Landmark,
            description: 'The Chinese Ministry of Education and Foreign Affairs issues your official JW202 (Self-funded) or JW201 (Scholarship) Visa Application Form.',
            details: ['Official JW202 / JW201 Form with red seal stamp', 'Crucial document required for X1 Long-term Student Visa', 'Direct verification by Chinese Embassy'],
          },
          {
            step: '03',
            title: 'Foreigner Physical Exam & Police Clearance',
            icon: DollarSign,
            description: 'Complete Foreigner Physical Examination Form with blood tests (HIV, Hepatitis B, Syphilis) and obtain Police Clearance Certificate from BD Police.',
            details: ['Foreigner Physical Examination Report signed by doctor', 'Police Clearance Certificate notarized & MOFA attested', 'Bank statement (৳5,00,000 – ৳8,00,000)'],
          },
          {
            step: '04',
            title: 'X1 Student Visa Submission at Chinese Visa Center',
            icon: Stethoscope,
            description: 'Submit your JW202 form, admission notice, physical exam, and passport to the Chinese Visa Application Service Center in Dhaka.',
            details: ['Chinese Visa Application Center in Dhaka submission', 'Passport photo with white background', 'Processing time 2–4 working days'],
          },
          {
            step: '05',
            title: 'Flight to China & Campus Registration',
            icon: PlaneTakeoff,
            description: 'Fly to Beijing, Shanghai, Guangzhou, or university city. Convert X1 visa to Residence Permit within 30 days of arrival in China.',
            details: ['Single entry X1 Visa stamp in passport', 'Convert to Residence Permit at local Police Entry-Exit Bureau', 'University dormitory registration'],
          },
        ];

      case 'southkorea':
        return [
          {
            step: '01',
            title: 'University Application & IELTS/TOPIK',
            icon: GraduationCap,
            description: 'Apply to Korean Universities in Seoul or regional campuses. Submit HSC/Bachelor marksheets with IELTS (Min 5.5 - 6.0) or TOPIK Korean score.',
            details: ['Receive Standard Certificate of Admission', 'Check University Business Registration Number', 'English-taught tracks (GKS / Self-funded)'],
          },
          {
            step: '02',
            title: 'Tuberculosis (TB) Medical Test in Dhaka',
            icon: Landmark,
            description: 'Korean Embassy requires mandatory Tuberculosis (TB) screening from embassy-designated hospitals in Dhaka (e.g. Universal Medical / Migration Health).',
            details: ['Chest X-Ray & TB Clearance Certificate', 'Must be completed within 3 months of visa filing', 'Official hospital report'],
          },
          {
            step: '03',
            title: 'Bank Deposit Solvency Certificate ($20,000 USD)',
            icon: DollarSign,
            description: 'Korean Ministry of Justice requires a Bank Deposit Certificate showing $20,000 USD (~৳24 Lacs) held in a frozen bank deposit for 30+ days.',
            details: ['Bank Deposit Certificate under student or parent name', 'Family Relationship Certificate notarized & attested', 'Proof of parent occupation & TIN'],
          },
          {
            step: '04',
            title: 'D-2 Student Visa Submission at Korean Embassy',
            icon: Stethoscope,
            description: 'Submit physical dossier with Certificate of Admission, TB test, and bank deposit certificate to the Embassy of the Republic of Korea in Madani Avenue, Dhaka.',
            details: ['Korean Embassy in Baridhara Dhaka submission', 'D-2 Single Entry Student Visa stamp', 'Processing time 3–4 weeks'],
          },
          {
            step: '05',
            title: 'Flight to Incheon & ARC Card Registration',
            icon: PlaneTakeoff,
            description: 'Fly to Incheon International Airport. Apply for Alien Registration Card (ARC) at local immigration office within 90 days for part-time work permit.',
            details: ['Incheon Airport arrival greeting', 'Apply for ARC Card (Alien Registration Card)', 'Permission to work part-time in Korea'],
          },
        ];

      default:
        // Default Malaysia / standard roadmap
        return [
          {
            step: '01',
            title: `Course Selection & Offer Letter for ${cName}`,
            icon: GraduationCap,
            description: `Submit your academic transcripts on StudyBuddy to receive your official University Offer Letter in ${cName}.`,
            details: ['Free eligibility evaluation', 'Receive official Offer Letter', 'Review tuition fee structure'],
          },
          {
            step: '02',
            title: 'Tuition Deposit & Visa Sponsorship Letter',
            icon: Landmark,
            description: `Pay initial tuition deposit via Bank Student File to receive official visa approval from ${cName} authorities (e.g. eVAL for Malaysia).`,
            details: ['Official visa approval letter dispatched', 'Sponsorship verification by university', 'Required before embassy submission'],
          },
          {
            step: '03',
            title: 'Academic Attestation & Bank Solvency',
            icon: DollarSign,
            description: 'Attest HSC/Bachelor certificates at Education Board and MOFA Dhaka. Prepare bank statement under student or parent name.',
            details: ['Education Board & MOFA Dhaka attestation', 'Bank solvency certificate', 'Affidavit of financial support'],
          },
          {
            step: '04',
            title: 'Health Exam & Embassy Visa Filing',
            icon: Stethoscope,
            description: `Undergo embassy health screening and submit your visa application dossier at the Embassy / High Commission of ${cName} in Dhaka.`,
            details: ['Medical health clearance report', 'Passport & biometrics submission', 'Visa processing fee payment'],
          },
          {
            step: '05',
            title: `Visa Stamping & Arrival in ${cName}`,
            icon: PlaneTakeoff,
            description: `Receive stamped Student Visa in your passport. Book student flight ticket and receive university campus airport pick-up.`,
            details: ['Passport returned with Student Visa stamp', 'Bank Student File activation', 'Accommodation & airport pickup'],
          },
        ];
    }
  };

  const steps = getCountrySteps(activeCountryObj.name);

  return (
    <div className="min-h-screen bg-[#FCFDFB] py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      
      {/* Back Link */}
      <Link to={ROUTES.UNIVERSITIES} className="inline-flex items-center gap-2 font-satoshi text-sm text-brand-primary hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to University Search
      </Link>

      {/* Header Banner */}
      <div className="border-b border-brand-border pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-brand-primary/10 text-brand-primary font-jakarta font-semibold text-xs mb-3">
          <ShieldCheck className="w-4 h-4" />
          Official Visa & Admission Guide for Bangladeshi Students
        </div>
        <h1 className="font-jakarta font-extrabold text-3xl sm:text-4xl text-brand-primary flex items-center gap-3">
          <span>{activeCountryObj.flag}</span>
          Study in {activeCountryObj.name} — Complete Guidelines
        </h1>
        <p className="font-satoshi text-brand-muted text-sm sm:text-base mt-2 max-w-3xl">
          Select a destination country tab below to view country-specific visa procedures, bank statement rules, and document checklists.
        </p>
      </div>

      {/* COUNTRY SELECTION TABS BAR (All 10 Countries) */}
      <div className="space-y-2">
        <span className="text-xs font-jakarta font-bold text-brand-primary uppercase tracking-wider block">
          Select Country Guideline Tab:
        </span>
        
        <div className="flex gap-2 overflow-x-auto pb-3 pt-1 scrollbar-none">
          {VISA_COUNTRIES.map((c) => {
            const isActive = c.code.toLowerCase() === activeCountryObj.code.toLowerCase();
            return (
              <button
                key={c.code}
                onClick={() => handleSelectCountry(c.code)}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-xl font-jakarta font-bold text-xs whitespace-nowrap transition-all border min-h-[44px] touch-manipulation ${
                  isActive
                    ? 'bg-brand-primary text-white border-brand-primary shadow-md scale-[1.02]'
                    : 'bg-white text-brand-text border-brand-border hover:bg-brand-bgSubtle hover:border-brand-primary/40'
                }`}
              >
                <span className="text-base">{c.flag}</span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Stats Grid for Active Country */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <GlassCard className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-satoshi text-brand-muted uppercase block font-semibold">Processing Timeline ({activeCountryObj.name})</span>
            <span className="font-jakarta font-bold text-lg text-brand-text">{guideline?.estimatedProcessingTime || '4–8 Weeks'}</span>
          </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-accent/20 flex items-center justify-center text-brand-text shrink-0">
            <DollarSign className="w-6 h-6 text-brand-primary" />
          </div>
          <div>
            <span className="text-xs font-satoshi text-brand-muted uppercase block font-semibold">Monthly Living Expense</span>
            <span className="font-jakarta font-bold text-lg text-brand-text">{guideline?.livingCostSummary || 'Varies by city'}</span>
          </div>
        </GlassCard>
      </div>

      {/* Section 1: Detailed 5-Step Process Roadmap for Active Country */}
      <div className="space-y-6">
        <div className="border-b border-brand-border pb-3">
          <h2 className="font-jakarta font-extrabold text-2xl text-brand-primary flex items-center gap-2">
            <FileText className="w-6 h-6 text-brand-accent" />
            Step-by-Step Visa Procedure for {activeCountryObj.name}
          </h2>
          <p className="font-satoshi text-xs text-brand-muted mt-1">
            Follow this 5-step roadmap tailored specifically for {activeCountryObj.name} student visa filing from Bangladesh.
          </p>
        </div>

        <div className="space-y-5">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.step} className="p-6 sm:p-8 relative overflow-hidden border-l-4 border-l-brand-primary">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-primary text-white font-jakarta font-extrabold text-lg flex items-center justify-center shrink-0 shadow-md">
                    {item.step}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5 text-brand-primary" />
                      <h3 className="font-jakarta font-bold text-xl text-brand-text">
                        {item.title}
                      </h3>
                    </div>

                    <p className="font-satoshi text-sm text-brand-text leading-relaxed">
                      {item.description}
                    </p>

                    <div className="bg-brand-bgSubtle p-3 rounded-lg border border-brand-border space-y-1.5">
                      {item.details.map((detail, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-2 text-xs font-satoshi text-brand-muted">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Section 2: Country Process Overview */}
      <GlassCard className="p-8 space-y-4 bg-gradient-to-r from-[#FCFDFB] to-brand-primary/5">
        <h2 className="font-jakarta font-bold text-2xl text-brand-primary flex items-center gap-2">
          <Building className="w-6 h-6" />
          Official Embassy Guidance ({activeCountryObj.name})
        </h2>
        <p className="font-satoshi text-brand-text text-base leading-relaxed">
          {guideline?.visaProcessSummary}
        </p>
      </GlassCard>

      {/* Section 3: Interactive Required Document Checklist for Active Country */}
      <GlassCard className="p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-brand-border pb-4">
          <div>
            <h2 className="font-jakarta font-bold text-2xl text-brand-primary flex items-center gap-2">
              <CheckSquare className="w-6 h-6" />
              Document Checklist ({activeCountryObj.name})
            </h2>
            <p className="font-satoshi text-xs text-brand-muted mt-1">
              Check off items as you prepare your physical file for embassy submission.
            </p>
          </div>
          <span className="text-xs font-jakarta font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-pill">
            {Object.values(checkedDocs).filter(Boolean).length} / {guideline?.documentChecklist?.length || 0} Ready
          </span>
        </div>

        <div className="space-y-3">
          {guideline?.documentChecklist?.map((doc, idx) => {
            const isDone = checkedDocs[idx];
            return (
              <div
                key={idx}
                onClick={() => toggleDoc(idx)}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer select-none ${
                  isDone
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                    : 'bg-brand-bgSubtle border-brand-border text-brand-text hover:bg-brand-primary/5'
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(isDone)}
                  onChange={() => toggleDoc(idx)}
                  className="mt-0.5 w-5 h-5 text-brand-primary rounded accent-brand-primary cursor-pointer"
                />
                <span className={`font-satoshi text-sm font-medium ${isDone ? 'line-through opacity-80' : ''}`}>
                  {doc}
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Section 4: Pro Advice for Bangladeshi Applicants */}
      <GlassCard className="p-8 space-y-4 border-amber-300 bg-amber-50/50">
        <h3 className="font-jakarta font-bold text-xl text-amber-900 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600" />
          Pro Tips for {activeCountryObj.name} Applicants from Bangladesh
        </h3>
        <ul className="space-y-2.5 font-satoshi text-xs text-amber-950">
          <li className="flex items-start gap-2">
            <span className="font-bold">•</span>
            <span><strong>Document Attestation:</strong> All academic marksheets and graduation certificates must be attested by the issuing Education Board, Ministry of Education, and Ministry of Foreign Affairs (MOFA) in Segunbagicha, Dhaka.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">•</span>
            <span><strong>Bank Solvency:</strong> Financial sponsor bank accounts should clearly show regular transaction history. Avoid sudden large lump-sum deposits right before visa filing.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">•</span>
            <span><strong>Student File:</strong> Always transfer university tuition fees through an official Bank Student File opened at a Bangladesh Bank authorized dealer bank (e.g. City Bank, EBL, BRAC Bank, Prime Bank).</span>
          </li>
        </ul>
      </GlassCard>

      {/* CTA Banner */}
      <GlassCard className="p-8 text-center bg-brand-primary text-brand-surface space-y-4 shadow-2xl">
        <h3 className="font-jakarta font-extrabold text-2xl text-white">
          Ready to Start Your {activeCountryObj.name} Application?
        </h3>
        <p className="font-satoshi text-sm text-gray-200 max-w-xl mx-auto">
          Apply online through StudyBuddy. Our automated system checks your eligibility and guides you through every step.
        </p>
        <Link to={ROUTES.UNIVERSITIES} className="inline-block pt-2">
          <GlassButton variant="secondary" size="lg">
            Explore {activeCountryObj.name} Universities
          </GlassButton>
        </Link>
      </GlassCard>

    </div>
  );
}
