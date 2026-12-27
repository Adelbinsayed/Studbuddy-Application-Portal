import { CountryGuideline } from '../models/CountryGuideline.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

const COUNTRY_DATA = {
  Malaysia: {
    country: 'Malaysia',
    visaProcessSummary: 'Apply through Education Malaysia Global Services (EMGS). Once your eVAL (Electronic Visa Approval Letter) is approved, apply for Single Entry Visa (SEV) at the Malaysian High Commission in Dhaka.',
    documentChecklist: [
      'Valid Passport (Min 18 months validity)',
      'eVAL (Electronic Visa Approval Letter from EMGS)',
      'University Offer Letter & Fee Payment Receipt',
      'Attested HSC / Bachelor Certificates & Transcripts',
      'IELTS Score Card (Min 5.5 - 6.0)',
      'Medical Examination Report & Health Declaration',
      'Bank Statement (Min ৳8,00,000 to ৳10,00,000)',
      'Passport size photos with Blue background',
    ],
    estimatedProcessingTime: '3–6 Weeks',
    livingCostSummary: '৳30,000 – ৳45,000 / month (Approx RM 1,200 – RM 1,800)',
  },
  UK: {
    country: 'UK',
    visaProcessSummary: 'Secure your CAS (Confirmation of Acceptance for Studies) from a UK university. Apply for Student Visa online, pay the IHS (Immigration Health Surcharge), and book biometric appointment at VFS Global Dhaka/Sylhet.',
    documentChecklist: [
      'Valid Passport & Previous Passports',
      'CAS Statement from Licensed UK Sponsor University',
      'IELTS Academic / PTE Academic Certificate',
      'Attested Academic Certificates & Mark Sheets',
      'Bank Statement held continuously for at least 28 days (Min ৳25,00,000 - ৳35,00,000)',
      'TB (Tuberculosis) Test Certificate from IOM Dhaka/Sylhet',
      'Proof of IHS & Visa Fee Payment',
      'ATAS Certificate (If required for STEM fields)',
    ],
    estimatedProcessingTime: '3–4 Weeks (Priority 5 Days)',
    livingCostSummary: '৳1,200,00 / month (London: ~£1,334/mo, Outer London: ~£1,023/mo)',
  },
  Australia: {
    country: 'Australia',
    visaProcessSummary: 'Receive Confirmation of Enrolment (CoE) after tuition deposit. Lodge Subclass 500 Student Visa application on ImmiAccount, provide Genuine Student (GS) response, and complete health examination.',
    documentChecklist: [
      'Valid Passport',
      'Official Confirmation of Enrolment (CoE)',
      'Genuine Student (GS) Statement & Support Docs',
      'OSHC (Overseas Student Health Cover) Insurance',
      'IELTS Academic / PTE / TOEFL Test Report',
      'Attested Academic Marksheets & Graduation Certificates',
      'Bank Statement & Financial Sponsor Affidavit (Min ৳30,00,000 - ৳40,00,000)',
      'Police Clearance Certificate from Bangladesh Police',
    ],
    estimatedProcessingTime: '4–8 Weeks',
    livingCostSummary: '৳1,30,000 – ৳1,60,000 / month (Approx AUD 2,000/mo)',
  },
  Newzeland: {
    country: 'Newzeland',
    visaProcessSummary: 'Obtain Offer of Place from New Zealand institution. Apply online for Fee Paying Student Visa, submit evidence of NZD 20,000/year living funds, and submit medical panel reports.',
    documentChecklist: [
      'Valid Passport',
      'Offer of Place from NZ Educational Institution',
      'Payment Receipt of Tuition Fees (After AIP)',
      'Financial Proof of NZD $20,000/year living funds (Min ৳20,00,000+)',
      'Chest X-Ray & Medical Examination Certificate',
      'Police Clearance Certificate from Bangladesh',
      'Statement of Purpose (SOP)',
      'IELTS Academic Certificate',
    ],
    estimatedProcessingTime: '4–8 Weeks',
    livingCostSummary: '৳1,10,000 – ৳1,40,000 / month (NZD $1,600 – $2,000/mo)',
  },
  China: {
    country: 'China',
    visaProcessSummary: 'Apply for JW202 or JW201 Visa Form along with University Admission Notice. Submit X1 Long-term Student Visa application at the Chinese Visa Application Service Center in Dhaka.',
    documentChecklist: [
      'Valid Passport (Min 6 months validity)',
      'Original JW202 / JW201 Foreign Student Visa Form',
      'Official Admission Notice from Chinese University',
      'Foreigner Physical Examination Form & Blood Test Reports',
      'Police Clearance Certificate (Notarized & MOFA Attested)',
      'Attested Academic Transcripts & Certificates',
      'Bank Statement (Min ৳5,00,000 – ৳8,00,000)',
      'Digital Passport Photos (White Background)',
    ],
    estimatedProcessingTime: '2–4 Weeks',
    livingCostSummary: '৳25,000 – ৳40,000 / month (RMB 1,500 – 2,500/mo)',
  },
  Spain: {
    country: 'Spain',
    visaProcessSummary: 'Obtain official admission from Spanish university. Apply for National Type D Student Visa at the Embassy of Spain in Dhaka, showing embassy-compliant health insurance and accredited funds.',
    documentChecklist: [
      'Valid Passport (Min 1 year validity)',
      'Official Admission Letter from Accredited Spanish University',
      'Public or Private Health Insurance (Full coverage in Spain)',
      'Medical Certificate (International Health Regulations 2005)',
      'Police Clearance Certificate with Hague Apostille / MOFA Attestation',
      'Proof of Economic Means (Min €600/month, Bank Statement ৳10,00,000+)',
      'Proof of Accommodation in Spain',
    ],
    estimatedProcessingTime: '4–8 Weeks',
    livingCostSummary: '৳70,000 – ৳95,000 / month (€600 – €900/mo)',
  },
  Ireland: {
    country: 'Ireland',
    visaProcessSummary: 'Pay tuition fees and receive Letter of Acceptance. Lodge online Stamp 2 Student Visa application via AVATS, pay visa fee, and submit physical dossier to VFS Global Dhaka.',
    documentChecklist: [
      'Valid Passport',
      'Official Letter of Acceptance from Irish Higher Education Institution',
      'Electronic Fee Payment Receipt (Min €6,000 upfront)',
      'Proof of English Language Proficiency (IELTS Min 6.0)',
      'Evidence of Financial Support (€10,000 living expenses + tuition balance, ~৳20,00,000+)',
      'Private Medical Insurance Policy',
      'Detailed Study & Work History Essay',
    ],
    estimatedProcessingTime: '6–8 Weeks',
    livingCostSummary: '৳1,10,000 – ৳1,50,000 / month (€1,000 – €1,300/mo)',
  },
  SouthKorea: {
    country: 'SouthKorea',
    visaProcessSummary: 'Obtain Certificate of Admission from a Korean university. Submit D-2 Student Visa application at the Embassy of the Republic of Korea in Dhaka after mandatory TB screening test.',
    documentChecklist: [
      'Valid Passport',
      'Standard Certificate of Admission (issued by President of Korean University)',
      'Business Registration Certificate of Korean University',
      'Tuberculosis (TB) Test Result from Embassy-Designated Hospital',
      'Attested HSC / Bachelor Academic Transcripts (MOFA & Education Board)',
      'Bank Deposit Certificate (Min $20,000 USD held for 1+ month, ~৳24,00,000)',
      'Family Relationship Certificate (Notarized)',
    ],
    estimatedProcessingTime: '3–5 Weeks',
    livingCostSummary: '৳45,000 – ৳65,000 / month (KRW 500,000 – 750,000/mo)',
  },
  Russia: {
    country: 'Russia',
    visaProcessSummary: 'Receive official Invitation Letter from the Ministry of Science & Higher Education of the Russian Federation. Apply for Student Visa at the Consular Section of Russian Embassy in Dhaka.',
    documentChecklist: [
      'Valid Passport (Min 18 months validity)',
      'Official Migration Invitation Letter from Ministry of Foreign Affairs Russia',
      'Official Admission Letter from State Russian University',
      'HIV-Negative Medical Test Certificate (Issued within 3 months)',
      'Attested Academic Certificates with Notarized Russian Translation',
      'Bank Statement (Min ৳5,00,000 – ৳8,00,000)',
      '3.5 x 4.5 cm Matte Photos',
    ],
    estimatedProcessingTime: '4–6 Weeks',
    livingCostSummary: '৳30,000 – ৳45,000 / month (RUB 25,000 – 35,000/mo)',
  },
  Japan: {
    country: 'Japan',
    visaProcessSummary: 'University applies for your Certificate of Eligibility (CoE) at Japanese Immigration. Upon CoE issuance, apply for Student Visa at the Embassy of Japan in Dhaka or VFS Global.',
    documentChecklist: [
      'Valid Passport',
      'Original Certificate of Eligibility (CoE) from Japanese Immigration',
      'Letter of Admission from Japanese Educational Institution',
      'Japanese Language Certificate (NAT-TEST / JLPT N5 or min 150 hours study)',
      'Sponsor Financial Certificate & 3 Years Income Tax Return',
      'Bank Deposit Certificate (Min ৳18,00,000 – ৳25,00,000)',
      'Kinship / Family Relationship Certificate',
    ],
    estimatedProcessingTime: '6–10 Weeks (CoE + Visa)',
    livingCostSummary: '৳60,000 – ৳90,000 / month (JPY 70,000 – 100,000/mo)',
  },
  Finland: {
    country: 'Finland',
    visaProcessSummary: 'Apply for a Finnish Residence Permit for Studies via Enter Finland after receiving your university offer letter, then complete biometric verification at VFS Global / Embassy of Finland.',
    documentChecklist: [
      'Valid Passport (Min 12 months validity)',
      'Official Admission Letter & Tuition Fee Payment / Scholarship Letter',
      'Bank Statement showing €6,720+/year (~৳8,80,000+) living funds in applicant’s own account',
      'Health Insurance covering €40,000–€120,000 medical expenses',
      'Attested Academic Certificates & Transcripts',
      'IELTS / PTE / SAT / Entrance Exam Results',
    ],
    estimatedProcessingTime: '4–8 Weeks',
    livingCostSummary: '৳85,000 – ৳1,10,000 / month (Approx €700 – €900/mo)',
  },
};

/**
 * Get Visa Guideline by Country (Public)
 * GET /api/guidelines/:country
 */
export async function getGuidelineByCountry(req, res, next) {
  try {
    const { country } = req.params;

    // Normalizing country key lookup
    const normalizedKey = Object.keys(COUNTRY_DATA).find(
      (k) => k.toLowerCase() === country.toLowerCase() ||
             (country.toLowerCase() === 'australia' && k.toLowerCase() === 'australia') ||
             (country.toLowerCase() === 'newzeland' && k.toLowerCase() === 'newzeland') ||
             (country.toLowerCase() === 'south korea' && k.toLowerCase() === 'southkorea')
    );

    const preset = normalizedKey ? COUNTRY_DATA[normalizedKey] : null;

    const guideline = await CountryGuideline.findOne({
      country: new RegExp(`^${country}$`, 'i'),
    }).lean();

    if (guideline) {
      return successResponse(res, guideline, 'Country guideline fetched successfully');
    }

    if (preset) {
      return successResponse(res, preset, 'Preset country guideline fetched');
    }

    // Default fallback if unknown country
    return successResponse(
      res,
      {
        country,
        visaProcessSummary: `Official student visa guidance for ${country}. Submit academic transcripts, valid passport, and proof of financial funds at the destination embassy in Dhaka.`,
        documentChecklist: [
          'Valid Passport (Min 6–12 months validity)',
          'University Offer Letter & Fee Payment Receipt',
          'Attested Academic Certificates & Mark Sheets',
          'IELTS / English Proficiency Certificate',
          'Bank Statement & Financial Sponsor Affidavit',
          'Medical Clearance & Police Clearance Certificate',
        ],
        estimatedProcessingTime: '4–8 Weeks',
        livingCostSummary: 'Varies by city and accommodation type.',
      },
      'Default guideline fetched'
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Upsert Country Guideline (Admin only)
 * POST /api/admin/guidelines
 */
export async function upsertGuideline(req, res, next) {
  try {
    const { country } = req.body;
    if (!country) throw new ApiError(400, 'Country name is required');

    const guideline = await CountryGuideline.findOneAndUpdate(
      { country: new RegExp(`^${country}$`, 'i') },
      req.body,
      { new: true, upsert: true, runValidators: true }
    );

    return successResponse(res, guideline, 'Guideline saved successfully');
  } catch (error) {
    next(error);
  }
}
