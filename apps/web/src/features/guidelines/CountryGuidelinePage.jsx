import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckSquare,
  GraduationCap,
  Landmark,
  Stethoscope,
  PlaneTakeoff,
  AlertCircle,
  DollarSign,
  Building,
  CheckCircle2,
} from 'lucide-react';
import {
  Barcode,
  DepartureLinkButton,
  MonoTag,
  Reveal,
  Stamp,
} from '../../components/ui/DepartureAtoms';
import { useGuidelines } from '../../shared/api/useUniversities';
import { ROUTES } from '../../lib/routes';
import { VISA_COUNTRIES, getCountryImage } from '../../shared/utils';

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
      <div className="max-w-[1240px] mx-auto px-5 py-16">
        <div className="bg-paper border border-ink/20 rounded-[14px] p-12 space-y-4 animate-pulse">
          <div className="h-8 bg-paper-deep rounded w-1/2 mx-auto" />
          <div className="h-4 bg-paper-warm rounded w-3/4 mx-auto" />
        </div>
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
    <div className="min-h-screen bg-paper text-ink pb-28">
      {/* Country Hero Banner */}
      <section className="relative bg-ink text-paper overflow-hidden meridians noise">
        <img
          src={getCountryImage(activeCountryObj.name)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/45" />
        <div className="relative max-w-[1240px] mx-auto px-5 pt-10 pb-14">
          <Reveal>
            <p className="font-mono text-[10.5px] tracking-[0.24em] uppercase text-paper/50 flex items-center gap-2">
              <Link to={ROUTES.HOME} className="hover:text-amber transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-amber">Visa guidelines</span>
            </p>

            {/* Country Selection Tabs */}
            <div className="mt-6 flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1">
              {VISA_COUNTRIES.map((c) => {
                const isActive = c.code.toLowerCase() === activeCountryObj.code.toLowerCase();
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c.code)}
                    className={`shrink-0 h-11 px-4 rounded-[9px] border font-bold text-[12.5px] flex items-center gap-2 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber text-ink border-amber shadow-hard-amber'
                        : 'border-paper/20 text-paper/70 hover:border-amber/60 hover:text-amber'
                    }`}
                  >
                    <span className="text-[15px]">{c.flag}</span>
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-start justify-between gap-8">
              <div className="max-w-2xl">
                <div className="flex items-center gap-4">
                  <span className="font-display font-semibold text-[3.2rem] leading-none">
                    {activeCountryObj.flag}
                  </span>
                  <div>
                    <MonoTag className="text-amber">Route briefing · {activeCountryObj.name}</MonoTag>
                    <h1 className="font-display font-semibold text-[clamp(2.1rem,4.6vw,3.3rem)] leading-[1.04] tracking-tight mt-1.5">
                      Study in <em className="italic text-amber">{activeCountryObj.name}.</em>
                    </h1>
                  </div>
                </div>
                <p className="mt-5 text-[15px] leading-relaxed text-paper/80">
                  {guideline?.visaProcessSummary ||
                    `Tailored student visa roadmap, bank solvency rules, and verified document checklist for ${activeCountryObj.name} from Bangladesh.`}
                </p>
              </div>
              <div className="hidden lg:block shrink-0">
                <Stamp tone="amber" rotate={6} className="!text-[12px] !px-4 !py-2.5">
                  Verified 2026
                </Stamp>
              </div>
            </div>

            {/* Fact Strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-paper/[0.05] border border-paper/15 rounded-[10px] px-4 py-3.5 backdrop-blur-sm">
                <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-paper/45">
                  Processing Timeline
                </p>
                <p className="font-mono font-semibold text-[13.5px] text-amber mt-1.5">
                  {guideline?.estimatedProcessingTime || '4–8 Weeks'}
                </p>
              </div>
              <div className="bg-paper/[0.05] border border-paper/15 rounded-[10px] px-4 py-3.5 backdrop-blur-sm">
                <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-paper/45">
                  Monthly Living Cost
                </p>
                <p className="font-mono font-semibold text-[13.5px] text-amber mt-1.5">
                  {guideline?.livingCostSummary || 'Varies by city'}
                </p>
              </div>
              <div className="bg-paper/[0.05] border border-paper/15 rounded-[10px] px-4 py-3.5 backdrop-blur-sm">
                <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-paper/45">
                  Checklist Progress
                </p>
                <p className="font-mono font-semibold text-[13.5px] text-amber mt-1.5">
                  {Object.values(checkedDocs).filter(Boolean).length} / {guideline?.documentChecklist?.length || 0} Ready
                </p>
              </div>
              <div className="bg-paper/[0.05] border border-paper/15 rounded-[10px] px-4 py-3.5 backdrop-blur-sm">
                <p className="font-mono text-[9px] tracking-[0.24em] uppercase text-paper/45">
                  Bank Transfer Rule
                </p>
                <p className="font-mono font-semibold text-[13.5px] text-amber mt-1.5">
                  BD Bank Student File
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-[1240px] mx-auto px-5 pt-14 grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10 items-start">
        {/* Left Column: 5-Step Visa Timeline + Embassy Advice */}
        <div className="space-y-10">
          <div>
            <div className="flex items-center gap-4">
              <span className="w-10 h-10 rounded-full bg-ink text-amber grid place-items-center font-mono font-bold text-[12px]">
                A
              </span>
              <h2 className="font-display font-semibold text-[clamp(1.5rem,2.8vw,2rem)] tracking-tight">
                The five-step visa timeline
              </h2>
            </div>

            <div className="relative pl-2 mt-8">
              <div className="space-y-4">
                {steps.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <Reveal key={item.step} delay={i * 75} className="relative flex gap-5 group">
                      <div className="relative z-10 shrink-0 w-[52px] h-[52px] rounded-[10px] bg-paper border-2 border-ink grid place-items-center font-mono font-bold text-[13px] shadow-hard group-hover:bg-amber transition-colors duration-300">
                        {item.step}
                      </div>
                      <div className="flex-1 bg-paper border border-ink/15 rounded-[12px] p-5 group-hover:border-ink group-hover:shadow-ticket transition-all duration-300">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-brand-primary shrink-0" />
                          <h3 className="font-display font-semibold text-[1.2rem] leading-snug text-ink">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-[13.5px] text-ink-soft leading-relaxed mt-2">
                          {item.description}
                        </p>
                        <div className="mt-3 bg-paper-warm border border-ink/10 rounded-[8px] p-3 space-y-1.5">
                          {item.details.map((detail, dIdx) => (
                            <div key={dIdx} className="flex items-center gap-2 text-[12px] text-ink-soft">
                              <CheckCircle2 className="w-3.5 h-3.5 text-stamp shrink-0" />
                              <span>{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Embassy Guidance Card */}
          <div className="bg-paper-warm border border-ink rounded-[14px] p-6 sm:p-8 shadow-ticket space-y-3">
            <div className="flex items-center gap-2 text-brand-primary">
              <Building className="w-5 h-5" />
              <MonoTag className="text-brand-primary">Official Embassy Guidance ({activeCountryObj.name})</MonoTag>
            </div>
            <p className="text-[14px] text-ink-soft leading-relaxed">
              {guideline?.visaProcessSummary}
            </p>
          </div>

          {/* Pro Advice for Bangladeshi Applicants */}
          <div className="bg-amber/15 border border-ink rounded-[14px] p-6 sm:p-8 space-y-4">
            <h3 className="font-display font-semibold text-[1.25rem] text-ink flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-deep shrink-0" />
              Pro Tips for {activeCountryObj.name} Applicants from Bangladesh
            </h3>
            <ul className="space-y-2.5 text-[13px] text-ink-soft leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-mono font-bold text-ink">01.</span>
                <span>
                  <strong className="text-ink">Document Attestation:</strong> All academic marksheets and graduation certificates must be attested by the issuing Education Board, Ministry of Education, and Ministry of Foreign Affairs (MOFA) in Segunbagicha, Dhaka.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-bold text-ink">02.</span>
                <span>
                  <strong className="text-ink">Bank Solvency:</strong> Financial sponsor bank accounts should clearly show regular transaction history. Avoid sudden large lump-sum deposits right before visa filing.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-bold text-ink">03.</span>
                <span>
                  <strong className="text-ink">Student File:</strong> Always transfer university tuition fees through an official Bank Student File opened at a Bangladesh Bank authorized dealer bank (e.g. City Bank, EBL, BRAC Bank, Prime Bank).
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Sidebar: Interactive Document Checklist + Quick Links + Counsellor */}
        <div className="space-y-6 lg:sticky lg:top-[100px]">
          <Reveal>
            <div className="bg-ink text-paper rounded-[14px] p-6 relative overflow-hidden noise border border-ink">
              <div className="flex items-center justify-between mb-4">
                <MonoTag className="text-amber">Documents checklist</MonoTag>
                <Barcode className="h-4 w-16 text-paper/30" bars={16} />
              </div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-paper/60 mb-4">
                {Object.values(checkedDocs).filter(Boolean).length} / {guideline?.documentChecklist?.length || 0} ITEMS PREPARED
              </p>

              <ul className="space-y-2.5">
                {guideline?.documentChecklist?.map((doc, idx) => {
                  const isDone = Boolean(checkedDocs[idx]);
                  return (
                    <li
                      key={idx}
                      onClick={() => toggleDoc(idx)}
                      className={`flex items-start gap-3 p-3 rounded-[9px] border transition-all cursor-pointer select-none ${
                        isDone
                          ? 'bg-amber/15 border-amber/50 text-paper'
                          : 'bg-paper/[0.04] border-paper/15 text-paper/85 hover:border-amber/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-[18px] h-[18px] shrink-0 grid place-items-center rounded-[4px] border ${
                          isDone
                            ? 'bg-amber border-amber text-ink'
                            : 'bg-paper/10 border-paper/30 text-transparent'
                        }`}
                      >
                        <CheckSquare className="w-3 h-3" />
                      </span>
                      <span className={`text-[13px] leading-snug ${isDone ? 'line-through opacity-75' : ''}`}>
                        {doc}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 pt-5 border-t border-dashed border-paper/20">
                <DepartureLinkButton
                  to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(activeCountryObj.name)}`}
                  variant="primary"
                  size="md"
                  className="w-full"
                >
                  Explore {activeCountryObj.name} Universities →
                </DepartureLinkButton>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="bg-paper border border-ink rounded-[14px] p-6 shadow-ticket">
              <MonoTag className="text-brand-primary">While you wait</MonoTag>
              <ul className="mt-4 space-y-3 text-[13.5px]">
                <li>
                  <Link
                    to={`${ROUTES.UNIVERSITIES}?country=${encodeURIComponent(activeCountryObj.name)}`}
                    className="flex items-center justify-between gap-3 font-semibold hover:text-brand-primary transition-colors"
                  >
                    Universities in {activeCountryObj.name}
                    <span className="font-mono text-[10px] text-ink-faint">BROWSE →</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services"
                    className="flex items-center justify-between gap-3 font-semibold hover:text-brand-primary transition-colors"
                  >
                    Housing &amp; pickup in {activeCountryObj.name}
                    <span className="font-mono text-[10px] text-ink-faint">MARKETPLACE →</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to={ROUTES.COMPARE}
                    className="flex items-center justify-between gap-3 font-semibold hover:text-brand-primary transition-colors"
                  >
                    Compare your shortlist
                    <span className="font-mono text-[10px] text-ink-faint">UP TO 4 →</span>
                  </Link>
                </li>
              </ul>
            </div>
          </Reveal>

          <Reveal delay={160}>
            <div className="border-2 border-dashed border-ink/30 rounded-[14px] p-5 text-center bg-paper-warm/60">
              <Stamp tone="red" rotate={-4}>Counsellor desk</Stamp>
              <p className="text-[13px] text-ink-soft leading-relaxed mt-4">
                Confused by bank solvency rules? Our Dhaka desk reviews your documents free before you file.
              </p>
              <a
                href="tel:+8801805758888"
                className="mt-3 inline-block font-mono font-semibold text-[13px] text-brand-primary u-sweep"
              >
                +880 1805-758888
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
