import { University } from '../models/University.js';
import { Course } from '../models/Course.js';
import { CountryGuideline } from '../models/CountryGuideline.js';
import { logger } from '../utils/logger.js';

export async function seedCatalog() {
  try {
    const uniCount = await University.countDocuments();
    if (uniCount > 0) {
      logger.info(`ℹ️ Catalog database already seeded (${uniCount} universities exist)`);
      return;
    }

    logger.info('🌱 Seeding University & Course Catalog...');

    // 10 Universities Data
    const universitiesData = [
      {
        name: 'University of Malaya (UM)',
        country: 'Malaysia',
        city: 'Kuala Lumpur',
        location: { lat: 3.1209, lng: 101.6538 },
        description: 'Malaysia’s premier public research university, top-ranked in Southeast Asia.',
        livingCostEstimateMonthly: 35000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'Heriot-Watt University Malaysia',
        country: 'Malaysia',
        city: 'Putrajaya',
        location: { lat: 2.9061, lng: 101.6738 },
        description: 'UK degree campus in Malaysia offering world-class STEM & business programs.',
        livingCostEstimateMonthly: 40000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'University of Hertfordshire',
        country: 'UK',
        city: 'Hatfield (London Near)',
        location: { lat: 51.7523, lng: -0.2432 },
        description: 'Modern UK university with high graduate employability and scholarship opportunities.',
        livingCostEstimateMonthly: 120000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'Coventry University',
        country: 'UK',
        city: 'Coventry',
        location: { lat: 52.4081, lng: -1.5061 },
        description: 'Award-winning UK university known for applied research and industrial placement.',
        livingCostEstimateMonthly: 110000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'Swinburne University of Technology',
        country: 'Australia',
        city: 'Melbourne',
        location: { lat: -37.8222, lng: 145.0387 },
        description: 'Top Australian institution for technology, innovation, and industry placements.',
        livingCostEstimateMonthly: 150000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'University of North Texas',
        country: 'USA',
        city: 'Denton, Texas',
        location: { lat: 33.2109, lng: -97.1467 },
        description: 'Major US tier-one research university offering generous STEM graduate assistantships.',
        livingCostEstimateMonthly: 130000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'Limkokwing University of Creative Technology',
        country: 'Malaysia',
        city: 'Cyberjaya',
        location: { lat: 2.9289, lng: 101.6622 },
        description: 'Global university renowned for multimedia, design, animation, and IT programs.',
        livingCostEstimateMonthly: 30000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'University of Windsor',
        country: 'Canada',
        city: 'Windsor, Ontario',
        location: { lat: 42.3043, lng: -83.0660 },
        description: 'Comprehensive Canadian university offering post-study work visa opportunities.',
        livingCostEstimateMonthly: 140000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'IU International University of Applied Sciences',
        country: 'Europe',
        city: 'Berlin, Germany',
        location: { lat: 52.5200, lng: 13.4050 },
        description: 'State-accredited German university offering English-taught degrees with job seeker visa.',
        livingCostEstimateMonthly: 95000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
      {
        name: 'Macquarie University',
        country: 'Australia',
        city: 'Sydney',
        location: { lat: -33.7758, lng: 151.1128 },
        description: '5-star rated university in Sydney with high graduate employment rates.',
        livingCostEstimateMonthly: 160000,
        currency: 'BDT',
        routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
      },
    ];

    const createdUnis = await University.insertMany(universitiesData);

    // 30 Courses Data across the 10 Universities
    const coursesData = [];
    createdUnis.forEach((uni) => {
      coursesData.push(
        {
          university: uni._id,
          name: `BSc in Computer Science & Artificial Intelligence`,
          level: 'Bachelor',
          durationMonths: 36,
          tuitionPerYear: uni.country === 'Malaysia' ? 350000 : uni.country === 'UK' ? 1450000 : 1800000,
          currency: 'BDT',
          intakes: ['January 2026', 'September 2026'],
          requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 },
        },
        {
          university: uni._id,
          name: `Master of Business Administration (Global MBA)`,
          level: 'Master',
          durationMonths: 18,
          tuitionPerYear: uni.country === 'Malaysia' ? 480000 : uni.country === 'UK' ? 1650000 : 2100000,
          currency: 'BDT',
          intakes: ['May 2026', 'September 2026'],
          requirements: { minGpa: 2.75, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5, workExperienceRequired: true },
        },
        {
          university: uni._id,
          name: `BSc in Software Engineering & Data Analytics`,
          level: 'Bachelor',
          durationMonths: 36,
          tuitionPerYear: uni.country === 'Malaysia' ? 320000 : uni.country === 'UK' ? 1390000 : 1750000,
          currency: 'BDT',
          intakes: ['January 2026', 'May 2026', 'September 2026'],
          requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 },
        }
      );
    });

    await Course.insertMany(coursesData);

    // Country Guidelines Data
    const guidelinesData = [
      {
        country: 'Malaysia',
        visaProcessSummary: 'EMGS Student Pass system. Fast eVAL processing within 3–4 weeks for Bangladeshi students.',
        documentChecklist: ['Passport 18+ months validity', 'HSC / A-Level Certificate & Transcript', 'IELTS 5.5+', 'EMGS Health Declaration Form', 'Offer Letter'],
        estimatedProcessingTime: '3-4 Weeks',
        livingCostSummary: 'Approx. ৳30,000–৳40,000 per month including hostel and food.',
      },
      {
        country: 'UK',
        visaProcessSummary: 'Student Route (Tier 4) Visa via CAS (Confirmation of Acceptance for Studies). Post-study Graduate Route (2 years).',
        documentChecklist: ['Valid Passport', 'Unconditional Offer Letter + CAS', 'IELTS UKVI (Min 6.0)', '28-day Bank Statement (approx. ৳25-30 Lac)', 'TB Medical Test'],
        estimatedProcessingTime: '3-6 Weeks',
        livingCostSummary: 'Approx. ৳1,10,000–৳1,30,000 per month.',
      },
      {
        country: 'USA',
        visaProcessSummary: 'F-1 Student Visa via I-20 form. Requires embassy interview in Dhaka.',
        documentChecklist: ['DS-160 Form Confirmation', 'I-20 Form from University', 'SEVIS I-901 Fee Receipt', 'Academic Transcripts & Certificates', 'Sponsor Financial Affidavit & Bank Statement'],
        estimatedProcessingTime: '4-8 Weeks',
        livingCostSummary: 'Approx. ৳1,20,000–৳1,50,000 per month.',
      },
      {
        country: 'Australia',
        visaProcessSummary: 'Subclass 500 Student Visa. Genuine Student (GS) assessment with 485 post-study work rights.',
        documentChecklist: ['Confirmation of Enrolment (CoE)', 'GS Statement', 'IELTS Academic (Min 6.5)', 'OOSHC Health Insurance', 'Bank Financial Proof'],
        estimatedProcessingTime: '4-6 Weeks',
        livingCostSummary: 'Approx. ৳1,40,000–৳1,70,000 per month.',
      },
    ];

    await CountryGuideline.insertMany(guidelinesData);
    logger.info(`✅ Successfully seeded 10 Universities, 30 Courses, and 4 Country Guidelines!`);
  } catch (error) {
    logger.error(`❌ Error seeding catalog: ${error.message}`);
  }
}
