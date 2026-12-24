import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { University } from '../models/University.js';
import { Course } from '../models/Course.js';
import { User, Student, UniversityStaff, Admin } from '../models/User.js';
import { logger } from '../utils/logger.js';

/**
 * Real-world university catalog across 6 target countries (2025-2026 tuition in BDT).
 * Approx rates used: 1 USD = 120 BDT, 1 AUD = 78 BDT, 1 EUR = 130 BDT.
 */
export const REAL_UNIVERSITIES = [
  // Australia
  {
    name: 'University of Melbourne',
    country: 'Australia',
    city: 'Melbourne',
    description: 'Australia’s #1 ranked Go8 research university with strong global employability.',
    livingCostEstimateMonthly: 185000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'Bachelor of Science (Computer Science)', level: 'Bachelor', durationMonths: 36, tuitionPerYear: 3900000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 3.3, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'Master of Information Technology', level: 'Master', durationMonths: 24, tuitionPerYear: 4100000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 3.2, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  {
    name: 'Monash University',
    country: 'Australia',
    city: 'Melbourne',
    description: 'Leading Australian Go8 university known for engineering, IT, and business.',
    livingCostEstimateMonthly: 170000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'Bachelor of Software Engineering', level: 'Bachelor', durationMonths: 48, tuitionPerYear: 3650000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 3.1, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'Master of Data Science', level: 'Master', durationMonths: 24, tuitionPerYear: 3820000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  // Malaysia
  {
    name: 'University of Malaya (UM)',
    country: 'Malaysia',
    city: 'Kuala Lumpur',
    description: 'Malaysia’s top public research university with affordable international tuition.',
    livingCostEstimateMonthly: 38000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' },
    courses: [
      { name: 'Bachelor of Computer Science (AI)', level: 'Bachelor', durationMonths: 42, tuitionPerYear: 540000, intakes: ['March 2026', 'October 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 5.5 } },
      { name: 'Master of Business Administration (MBA)', level: 'Master', durationMonths: 18, tuitionPerYear: 720000, intakes: ['March 2026', 'October 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
  {
    name: 'Monash University Malaysia',
    country: 'Malaysia',
    city: 'Bandar Sunway',
    description: 'Australian Go8 branch campus in Malaysia offering identical Monash degrees at lower cost.',
    livingCostEstimateMonthly: 45000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'Bachelor of Computer Science', level: 'Bachelor', durationMonths: 36, tuitionPerYear: 1380000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'Master of Business Information Systems', level: 'Master', durationMonths: 24, tuitionPerYear: 1560000, intakes: ['February 2026', 'July 2026'], requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  // China
  {
    name: 'Tsinghua University',
    country: 'China',
    city: 'Beijing',
    description: 'China’s #1 STEM and engineering powerhouse with CSC scholarship pathways.',
    livingCostEstimateMonthly: 45000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BEng in Computer Science & Technology', level: 'Bachelor', durationMonths: 48, tuitionPerYear: 600000, intakes: ['September 2026'], requirements: { minGpa: 3.5, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'Master of Advanced Computing (English)', level: 'Master', durationMonths: 24, tuitionPerYear: 780000, intakes: ['September 2026'], requirements: { minGpa: 3.3, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  {
    name: 'Zhejiang University',
    country: 'China',
    city: 'Hangzhou',
    description: 'Top C9 League Chinese university offering English-taught engineering and MBBS/STEM tracks.',
    livingCostEstimateMonthly: 40000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BSc in Mechanical Engineering', level: 'Bachelor', durationMonths: 48, tuitionPerYear: 480000, intakes: ['September 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
      { name: 'Master of Civil Engineering', level: 'Master', durationMonths: 24, tuitionPerYear: 620000, intakes: ['September 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
  // South Korea
  {
    name: 'KAIST',
    country: 'South Korea',
    city: 'Daejeon',
    description: 'Korea’s premier science & technology institute with English-medium STEM degrees.',
    livingCostEstimateMonthly: 55000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' },
    courses: [
      { name: 'BSc in Electrical Engineering', level: 'Bachelor', durationMonths: 48, tuitionPerYear: 820000, intakes: ['March 2026', 'September 2026'], requirements: { minGpa: 3.5, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'MS in Artificial Intelligence', level: 'Master', durationMonths: 24, tuitionPerYear: 960000, intakes: ['March 2026', 'September 2026'], requirements: { minGpa: 3.3, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  {
    name: 'Yonsei University',
    country: 'South Korea',
    city: 'Seoul',
    description: 'Prestigious SKY university in Seoul with Underwood International College.',
    livingCostEstimateMonthly: 65000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BA in International Business', level: 'Bachelor', durationMonths: 48, tuitionPerYear: 960000, intakes: ['March 2026', 'September 2026'], requirements: { minGpa: 3.2, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
      { name: 'Master of Global Affairs & Policy', level: 'Master', durationMonths: 24, tuitionPerYear: 1140000, intakes: ['March 2026', 'September 2026'], requirements: { minGpa: 3.1, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5 } },
    ],
  },
  // Hungary
  {
    name: 'University of Debrecen',
    country: 'Hungary',
    city: 'Debrecen',
    description: 'Popular Hungarian university for international IT, engineering, and medical programs.',
    livingCostEstimateMonthly: 55000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BSc in Computer Science', level: 'Bachelor', durationMonths: 36, tuitionPerYear: 780000, intakes: ['February 2026', 'September 2026'], requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 5.5 } },
      { name: 'MSc in Software Engineering', level: 'Master', durationMonths: 24, tuitionPerYear: 910000, intakes: ['February 2026', 'September 2026'], requirements: { minGpa: 2.9, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
  {
    name: 'Eötvös Loránd University (ELTE)',
    country: 'Hungary',
    city: 'Budapest',
    description: 'Hungary’s oldest and top-ranked research university located in Budapest.',
    livingCostEstimateMonthly: 65000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BSc in Computer Science (ELTE)', level: 'Bachelor', durationMonths: 36, tuitionPerYear: 650000, intakes: ['September 2026'], requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
      { name: 'MSc in Data Science & Analytics', level: 'Master', durationMonths: 24, tuitionPerYear: 780000, intakes: ['September 2026'], requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
  // Lithuania
  {
    name: 'Vilnius University',
    country: 'Lithuania',
    city: 'Vilnius',
    description: 'Oldest university in the Baltics offering affordable EU-recognized degrees in English.',
    livingCostEstimateMonthly: 55000,
    routing: { studentSubmissionRoute: 'DIRECT_TO_UNIVERSITY', agentSubmissionRoute: 'DIRECT_TO_UNIVERSITY' },
    courses: [
      { name: 'BSc in Software Engineering', level: 'Bachelor', durationMonths: 42, tuitionPerYear: 520000, intakes: ['September 2026'], requirements: { minGpa: 2.7, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 5.5 } },
      { name: 'MSc in Financial & Actuarial Mathematics', level: 'Master', durationMonths: 24, tuitionPerYear: 680000, intakes: ['September 2026'], requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
  {
    name: 'Kaunas University of Technology (KTU)',
    country: 'Lithuania',
    city: 'Kaunas',
    description: 'Leading Baltic technological university with strong industry links and low tuition.',
    livingCostEstimateMonthly: 50000,
    routing: { studentSubmissionRoute: 'VIA_ADMIN', agentSubmissionRoute: 'VIA_ADMIN' },
    courses: [
      { name: 'BSc in Artificial Intelligence', level: 'Bachelor', durationMonths: 42, tuitionPerYear: 468000, intakes: ['September 2026'], requirements: { minGpa: 2.6, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 5.5 } },
      { name: 'MSc in Cybersecurity & Informatics', level: 'Master', durationMonths: 24, tuitionPerYear: 624000, intakes: ['September 2026'], requirements: { minGpa: 2.8, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 } },
    ],
  },
];

/**
 * Generates 25 realistic Bangladeshi study-abroad student profiles (Bachelor & Master).
 */
export function buildRandomStudents() {
  const firstNames = [
    'Tanvir', 'Nusrat', 'Rafi', 'Farhana', 'Mahmud',
    'Tasnim', 'Sajid', 'Maliha', 'Ashik', 'Sumaiya',
    'Nafis', 'Tanjina', 'Rakib', 'Nadia', 'Imran',
    'Sabiha', 'Tariq', 'Fariha', 'Zayed', 'Mehjabin',
    'Shafiq', 'Lamia', 'Hasib', 'Anika', 'Fahim',
  ];
  const lastNames = ['Ahmed', 'Rahman', 'Islam', 'Hossain', 'Chowdhury', 'Karim', 'Sultana', 'Hasan'];
  const countries = ['Australia', 'Malaysia', 'China', 'South Korea', 'Hungary', 'Lithuania'];
  const englishTypes = ['IELTS', 'PTE', 'Duolingo', 'TOEFL'];

  return firstNames.map((first, idx) => {
    const isMaster = idx % 2 === 1;
    const last = lastNames[idx % lastNames.length];
    const targetCountry = countries[idx % countries.length];
    const gpa = isMaster ? Number((2.9 + (idx % 10) * 0.1).toFixed(2)) : Number((4.0 + (idx % 10) * 0.1).toFixed(2));
    const scale = isMaster ? 4.0 : 5.0;
    const ieltsScore = Number((5.5 + (idx % 4) * 0.5).toFixed(1));
    const funds = (targetCountry === 'Australia' ? 3500000 : 1200000) + (idx % 5) * 300000;

    return {
      email: `student${idx + 1}@studybuddy.test`,
      fullName: `${first} ${last}`,
      phone: `+880171${String(100000 + idx * 1234).slice(0, 7)}`,
      nationality: 'Bangladeshi',
      academicHistory: [
        {
          level: isMaster ? 'Bachelor' : 'HSC',
          institution: isMaster ? 'North South University' : 'Dhaka College',
          gpa,
          scale,
          graduationYear: 2023 + (idx % 3),
        },
      ],
      englishTest: {
        type: englishTypes[idx % 1] || 'IELTS',
        score: ieltsScore,
      },
      financials: {
        sponsorType: idx % 3 === 0 ? 'self' : 'family',
        proofOfFundsAmount: funds,
        currency: 'BDT',
      },
      preferences: {
        countries: [targetCountry],
        studyLevel: isMaster ? 'Master' : 'Bachelor',
        courses: [isMaster ? 'Data Science' : 'Computer Science'],
        intake: 'September 2026',
      },
    };
  });
}

/**
 * Seeds universities, courses, 25 students, and 6 university admins into MongoDB.
 */
export async function seedRealData() {
  const createdUniversities = [];
  const createdCourses = [];

  for (const uniData of REAL_UNIVERSITIES) {
    const { courses, ...uniFields } = uniData;
    const uni = await University.findOneAndUpdate(
      { name: uniFields.name },
      { ...uniFields, isActive: true },
      { upsert: true, new: true }
    );
    createdUniversities.push(uni);

    for (const c of courses) {
      const course = await Course.findOneAndUpdate(
        { university: uni._id, name: c.name },
        { ...c, university: uni._id, currency: 'BDT' },
        { upsert: true, new: true }
      );
      createdCourses.push(course);
    }
  }

  // Seed 25 students
  const studentPasswordHash = await User.hashPassword('StudentPass123!');
  const studentsData = buildRandomStudents();
  const createdStudents = [];

  for (const s of studentsData) {
    const student = await Student.findOneAndUpdate(
      { email: s.email },
      { ...s, passwordHash: studentPasswordHash, status: 'active' },
      { upsert: true, new: true }
    );
    createdStudents.push(student);
  }

  // Seed 6 University Admins (one per country: 3 DIRECT, 3 VIA_ADMIN)
  const staffPasswordHash = await User.hashPassword('UniAdmin123!');
  const targetUniIndices = [0, 2, 4, 6, 8, 10]; // Melbourne (VIA), UM (DIRECT), Tsinghua (VIA), KAIST (DIRECT), Debrecen (DIRECT), Vilnius (DIRECT)
  const createdUniAdmins = [];

  for (const idx of targetUniIndices) {
    const uni = createdUniversities[idx];
    const slug = uni.country.toLowerCase().replace(/\s+/g, '');
    const email = `admissions.${slug}@university.test`;
    const staff = await UniversityStaff.findOneAndUpdate(
      { email },
      {
        email,
        passwordHash: staffPasswordHash,
        fullName: `${uni.name} Admissions Admin`,
        university: uni._id,
        department: 'International Admissions',
        status: 'active',
      },
      { upsert: true, new: true }
    );
    createdUniAdmins.push(staff);
  }

  logger.info(
    `✅ Seeded ${createdUniversities.length} universities, ${createdCourses.length} courses, ${createdStudents.length} students, ${createdUniAdmins.length} university admins`
  );

  return { createdUniversities, createdCourses, createdStudents, createdUniAdmins };
}

// Allow running standalone via `npm run seed:real`
if (process.argv[1]?.endsWith('seedRealData.js')) {
  connectDB()
    .then(() => seedRealData())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
