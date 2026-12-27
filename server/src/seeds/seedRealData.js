import { connectDB } from '../config/db.js';
import { University } from '../models/University.js';
import { Course } from '../models/Course.js';
import { Application } from '../models/Application.js';
import { User, Student, Agent, UniversityStaff } from '../models/User.js';
import { logger } from '../utils/logger.js';

/**
 * Compact catalog definitions for 60 real universities (10 per country across
 * Australia, Malaysia, China, South Korea, Hungary, Lithuania) with realistic
 * 2025-2026 tuition fees in BDT and courses spanning all 12 study subjects.
 */
const COUNTRY_UNIVERSITIES = {
  Australia: {
    livingCost: 175000,
    unis: [
      { name: 'University of Melbourne', city: 'Melbourne', tuitionBase: 3900000, route: 'VIA_ADMIN', desc: 'Australia’s #1 ranked Go8 research university with strong global employability.' },
      { name: 'Monash University', city: 'Melbourne', tuitionBase: 3650000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Leading Australian Go8 university known for engineering, IT, and business.' },
      { name: 'University of Sydney', city: 'Sydney', tuitionBase: 3850000, route: 'VIA_ADMIN', desc: 'Australia’s first university offering top-ranked STEM, law, and health degrees.' },
      { name: 'UNSW Sydney', city: 'Sydney', tuitionBase: 3750000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Premier engineering, cybersecurity, and finance powerhouse in Sydney.' },
      { name: 'Australian National University (ANU)', city: 'Canberra', tuitionBase: 3600000, route: 'VIA_ADMIN', desc: 'National research university excelling in AI, policy, and sciences.' },
      { name: 'University of Queensland', city: 'Brisbane', tuitionBase: 3450000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Go8 leader in biotechnology, engineering, and business analytics.' },
      { name: 'Curtin University', city: 'Perth', tuitionBase: 2800000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Industry-connected university with practical engineering and IT programs.' },
      { name: 'RMIT University', city: 'Melbourne', tuitionBase: 2950000, route: 'VIA_ADMIN', desc: 'Global university of technology, design, architecture, and enterprise.' },
      { name: 'Macquarie University', city: 'Sydney', tuitionBase: 3050000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Known for accounting, finance, cybersecurity, and data science.' },
      { name: 'Deakin University', city: 'Melbourne', tuitionBase: 2750000, route: 'DIRECT_TO_UNIVERSITY', desc: 'High student satisfaction with strong software engineering and health tracks.' },
    ],
  },
  Malaysia: {
    livingCost: 40000,
    unis: [
      { name: 'University of Malaya (UM)', city: 'Kuala Lumpur', tuitionBase: 540000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Malaysia’s #1 public research university with affordable international tuition.' },
      { name: 'Monash University Malaysia', city: 'Bandar Sunway', tuitionBase: 1380000, route: 'VIA_ADMIN', desc: 'Australian Go8 branch campus in Malaysia offering identical Monash degrees.' },
      { name: 'Taylor’s University', city: 'Subang Jaya', tuitionBase: 920000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top-ranked private university famous for hospitality, business, and computing.' },
      { name: 'UCSI University', city: 'Kuala Lumpur', tuitionBase: 760000, route: 'VIA_ADMIN', desc: 'Career-focused university with co-op placements and engineering programs.' },
      { name: 'Asia Pacific University (APU)', city: 'Kuala Lumpur', tuitionBase: 720000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Premier tech university specializing in cybersecurity, AI, and software engineering.' },
      { name: 'Universiti Teknologi Malaysia (UTM)', city: 'Johor Bahru', tuitionBase: 520000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Leading public engineering and technology university in Malaysia.' },
      { name: 'Universiti Putra Malaysia (UPM)', city: 'Serdang', tuitionBase: 500000, route: 'VIA_ADMIN', desc: 'Top public research university with strong science, business, and engineering.' },
      { name: 'Sunway University', city: 'Bandar Sunway', tuitionBase: 880000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Modern campus offering dual UK-validated degrees in finance, IT, and design.' },
      { name: 'Heriot-Watt University Malaysia', city: 'Putrajaya', tuitionBase: 1150000, route: 'VIA_ADMIN', desc: 'UK branch campus offering British engineering, actuarial science, and business.' },
      { name: 'Multimedia University (MMU)', city: 'Cyberjaya', tuitionBase: 640000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Malaysia’s pioneer digital tech and creative multimedia university.' },
    ],
  },
  China: {
    livingCost: 42000,
    unis: [
      { name: 'Tsinghua University', city: 'Beijing', tuitionBase: 600000, route: 'VIA_ADMIN', desc: 'China’s #1 STEM and engineering powerhouse with CSC scholarship pathways.' },
      { name: 'Zhejiang University', city: 'Hangzhou', tuitionBase: 480000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top C9 League university offering English-taught engineering and STEM tracks.' },
      { name: 'Peking University', city: 'Beijing', tuitionBase: 620000, route: 'VIA_ADMIN', desc: 'Historic C9 institution excelling in business, law, data science, and humanities.' },
      { name: 'Fudan University', city: 'Shanghai', tuitionBase: 580000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Elite Shanghai university known for medicine, finance, and computer science.' },
      { name: 'Shanghai Jiao Tong University', city: 'Shanghai', tuitionBase: 560000, route: 'VIA_ADMIN', desc: 'Top engineering, AI, and mechanical design university in Shanghai.' },
      { name: 'USTC (University of Science & Technology of China)', city: 'Hefei', tuitionBase: 450000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Premier research institute for quantum computing, physics, and AI.' },
      { name: 'Nanjing University', city: 'Nanjing', tuitionBase: 460000, route: 'DIRECT_TO_UNIVERSITY', desc: 'C9 League university offering strong software engineering and business tracks.' },
      { name: 'Wuhan University', city: 'Wuhan', tuitionBase: 440000, route: 'VIA_ADMIN', desc: 'Renowned for civil engineering, medicine (MBBS), and remote sensing.' },
      { name: 'Harbin Institute of Technology', city: 'Harbin', tuitionBase: 430000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top aerospace, robotics, and mechanical engineering university.' },
      { name: 'Xi’an Jiaotong-Liverpool University (XJTLU)', city: 'Suzhou', tuitionBase: 1050000, route: 'DIRECT_TO_UNIVERSITY', desc: 'English-medium Sino-British university awarding dual UK/China degrees.' },
    ],
  },
  'South Korea': {
    livingCost: 58000,
    unis: [
      { name: 'KAIST', city: 'Daejeon', tuitionBase: 820000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Korea’s premier science & technology institute with English-medium STEM degrees.' },
      { name: 'Yonsei University', city: 'Seoul', tuitionBase: 960000, route: 'VIA_ADMIN', desc: 'Prestigious SKY university in Seoul with Underwood International College.' },
      { name: 'Seoul National University (SNU)', city: 'Seoul', tuitionBase: 880000, route: 'VIA_ADMIN', desc: 'South Korea’s top national university across engineering, business, and law.' },
      { name: 'Korea University', city: 'Seoul', tuitionBase: 940000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Elite SKY university known for international business, AI, and cybersecurity.' },
      { name: 'Sungkyunkwan University (SKKU)', city: 'Seoul', tuitionBase: 860000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Samsung-backed research leader in software engineering and data science.' },
      { name: 'Hanyang University', city: 'Seoul', tuitionBase: 840000, route: 'VIA_ADMIN', desc: 'Top engineering, architecture, and automotive design university in Seoul.' },
      { name: 'POSTECH', city: 'Pohang', tuitionBase: 780000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Elite science and engineering university with generous graduate funding.' },
      { name: 'Kyung Hee University', city: 'Seoul', tuitionBase: 800000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Popular for hospitality, international relations, and computer engineering.' },
      { name: 'Sejong University', city: 'Seoul', tuitionBase: 740000, route: 'VIA_ADMIN', desc: 'Fast-growing Seoul university strong in AI, hospitality, and design.' },
      { name: 'Chung-Ang University', city: 'Seoul', tuitionBase: 760000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Well-known for business, media design, and software programs.' },
    ],
  },
  Hungary: {
    livingCost: 58000,
    unis: [
      { name: 'University of Debrecen', city: 'Debrecen', tuitionBase: 780000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Popular Hungarian university for international IT, engineering, and medicine.' },
      { name: 'Eötvös Loránd University (ELTE)', city: 'Budapest', tuitionBase: 650000, route: 'VIA_ADMIN', desc: 'Hungary’s oldest and top-ranked research university located in Budapest.' },
      { name: 'University of Szeged', city: 'Szeged', tuitionBase: 700000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top European research university with affordable living and Stipendium Hungaricum.' },
      { name: 'Budapest University of Technology & Economics (BME)', city: 'Budapest', tuitionBase: 760000, route: 'VIA_ADMIN', desc: 'Hungary’s leading engineering, architecture, and computer science institute.' },
      { name: 'Corvinus University of Budapest', city: 'Budapest', tuitionBase: 740000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Premier Central European business, finance, and economics university.' },
      { name: 'Semmelweis University', city: 'Budapest', tuitionBase: 1650000, route: 'VIA_ADMIN', desc: 'Globally recognized medical and health sciences university in Budapest.' },
      { name: 'University of Pécs', city: 'Pécs', tuitionBase: 680000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Historic university offering English-taught engineering, law, and medicine.' },
      { name: 'Óbuda University', city: 'Budapest', tuitionBase: 580000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Applied sciences university specializing in cybersecurity and robotics.' },
      { name: 'MATE (Hungarian University of Agriculture & Life Sciences)', city: 'Gödöllő', tuitionBase: 540000, route: 'VIA_ADMIN', desc: 'Leading European university for environmental engineering and life sciences.' },
      { name: 'Budapest Metropolitan University (METU)', city: 'Budapest', tuitionBase: 620000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Modern private university known for graphic design, tourism, and business.' },
    ],
  },
  Lithuania: {
    livingCost: 52000,
    unis: [
      { name: 'Vilnius University', city: 'Vilnius', tuitionBase: 520000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Oldest university in the Baltics offering affordable EU-recognized English degrees.' },
      { name: 'Kaunas University of Technology (KTU)', city: 'Kaunas', tuitionBase: 468000, route: 'VIA_ADMIN', desc: 'Leading Baltic technological university with strong industry links and low tuition.' },
      { name: 'VILNIUS TECH', city: 'Vilnius', tuitionBase: 490000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Premier civil engineering, architecture, and aviation university in Vilnius.' },
      { name: 'Lithuanian University of Health Sciences (LSMU)', city: 'Kaunas', tuitionBase: 1350000, route: 'VIA_ADMIN', desc: 'Largest biomedical and medicine university in Lithuania.' },
      { name: 'Vytautas Magnus University (VMU)', city: 'Kaunas', tuitionBase: 450000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Liberal arts and informatics university offering merit tuition waivers.' },
      { name: 'Mykolas Romeris University (MRU)', city: 'Vilnius', tuitionBase: 430000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Specialized in international law, cybersecurity, and public administration.' },
      { name: 'Klaipėda University', city: 'Klaipėda', tuitionBase: 410000, route: 'VIA_ADMIN', desc: 'Coastal Baltic university strong in marine engineering and business.' },
      { name: 'ISM University of Management & Economics', city: 'Vilnius', tuitionBase: 690000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top-ranked Baltic business and finance school.' },
      { name: 'Kazimieras Simonavičius University (KSU)', city: 'Vilnius', tuitionBase: 420000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Boutique university focused on aviation management, law, and IT.' },
      { name: 'Vilnius Academy of Arts (VAA)', city: 'Vilnius', tuitionBase: 480000, route: 'VIA_ADMIN', desc: 'Leading Baltic institution for graphic design and architecture.' },
    ],
  },
  Finland: {
    livingCost: 95000,
    unis: [
      { name: 'University of Helsinki', city: 'Helsinki', tuitionBase: 1950000, route: 'VIA_ADMIN', desc: 'Finland’s #1 comprehensive research university ranked among global top 100.' },
      { name: 'Aalto University', city: 'Espoo', tuitionBase: 1850000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Nordic leader in technology, business, AI, and design.' },
      { name: 'Tampere University', city: 'Tampere', tuitionBase: 1560000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Multidisciplinary Finnish university strong in software engineering and health.' },
      { name: 'University of Oulu', city: 'Oulu', tuitionBase: 1430000, route: 'VIA_ADMIN', desc: 'Northern research hub famous for wireless communications, 6G, and IT.' },
      { name: 'University of Turku', city: 'Turku', tuitionBase: 1500000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Historic Finnish university offering English-taught STEM and biosciences.' },
      { name: 'LUT University', city: 'Lappeenranta', tuitionBase: 1450000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Clean energy, mechanical engineering, and business analytics pioneer.' },
      { name: 'University of Jyväskylä', city: 'Jyväskylä', tuitionBase: 1380000, route: 'VIA_ADMIN', desc: 'Renowned for cybersecurity, education sciences, and data analytics.' },
      { name: 'University of Eastern Finland (UEF)', city: 'Kuopio', tuitionBase: 1300000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Leading university in public health, photonics, and environmental sciences.' },
      { name: 'Åbo Akademi University', city: 'Turku', tuitionBase: 1350000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Strong chemical engineering, IT, and governance master’s programs.' },
      { name: 'University of Vaasa', city: 'Vaasa', tuitionBase: 1320000, route: 'VIA_ADMIN', desc: 'Nordic energy-hub university known for finance, business, and smart systems.' },
      { name: 'Metropolia University of Applied Sciences', city: 'Helsinki', tuitionBase: 1170000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Finland’s largest UAS offering career-ready IT, civil, and nursing degrees.' },
      { name: 'Haaga-Helia University of Applied Sciences', city: 'Helsinki', tuitionBase: 1150000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Top applied university for hospitality, tourism, and business IT.' },
      { name: 'Laurea University of Applied Sciences', city: 'Vantaa', tuitionBase: 1100000, route: 'VIA_ADMIN', desc: 'Practical degree tracks in cybersecurity, business, and service design.' },
      { name: 'LAB University of Applied Sciences', city: 'Lahti', tuitionBase: 1040000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Affordable Finnish UAS strong in mechanical engineering and graphic design.' },
      { name: 'Savonia University of Applied Sciences', city: 'Kuopio', tuitionBase: 1040000, route: 'DIRECT_TO_UNIVERSITY', desc: 'Applied engineering, IoT, and international business programs.' },
    ],
  },
};

const SUBJECT_TRACKS = [
  { bachelor: 'BSc in Computer Science & IT', master: 'MSc in Computer Science & IT' },
  { bachelor: 'BSc in Software Engineering & AI', master: 'MSc in Software Engineering & AI' },
  { bachelor: 'BBA in Business & Administration', master: 'MBA in Business & Administration' },
  { bachelor: 'BSc in Finance & Accounting', master: 'MSc in Finance & Accounting' },
  { bachelor: 'BEng in Electrical & Electronic Engineering', master: 'MEng in Electrical & Electronic Engineering' },
  { bachelor: 'BEng in Mechanical Engineering', master: 'MEng in Mechanical Engineering' },
  { bachelor: 'BEng in Civil Engineering', master: 'MEng in Civil Engineering' },
  { bachelor: 'BSc in Medicine & Public Health', master: 'Master of Medicine & Public Health' },
  { bachelor: 'BSc in Cybersecurity & Networking', master: 'MSc in Cybersecurity & Networking' },
  { bachelor: 'BA in Hospitality & Tourism', master: 'MSc in Hospitality & Tourism' },
  { bachelor: 'LLB in Law & Legal Studies', master: 'LLM in Law & Legal Studies' },
  { bachelor: 'BA in Graphic Design & Architecture', master: 'MDes in Graphic Design & Architecture' },
];

/**
 * Full list of 60 real universities (10 per country) with courses spanning all 12 subjects.
 */
export const REAL_UNIVERSITIES = Object.entries(COUNTRY_UNIVERSITIES).flatMap(([country, cfg]) =>
  cfg.unis.map((u, idx) => {
    const trackA = SUBJECT_TRACKS[idx % SUBJECT_TRACKS.length];
    const trackB = SUBJECT_TRACKS[(idx + 2) % SUBJECT_TRACKS.length];
    const minGpa = Number((2.7 + (idx % 4) * 0.2).toFixed(1));
    const minIelts = idx % 2 === 0 ? 6.0 : 6.5;
    const isNoAppFee = idx % 3 === 0 || country === 'Malaysia' || country === 'Hungary';
    const hasScholarship = idx % 4 !== 3;
    const appFeeBDT = isNoAppFee ? 0 : country === 'Australia' ? 9500 : 6000;
    const tags = [
      idx % 2 === 0 ? 'High Job Demand' : 'Popular',
      isNoAppFee ? 'No App Fee' : 'Fast Acceptance',
      ...(hasScholarship ? ['Scholarships Available'] : []),
    ];

    return {
      name: u.name,
      country,
      city: u.city,
      description: u.desc,
      livingCostEstimateMonthly: cfg.livingCost,
      institutionType: idx % 3 === 2 ? 'Private' : 'Public',
      acceptanceRate: 52 + (idx * 4) % 38,
      applicationFeeBDT: appFeeBDT,
      avgProcessingDays: idx % 2 === 0 ? 10 : 18,
      postStudyWorkAvailable: country !== 'China',
      officialWebsite: `https://www.${u.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}.edu`,
      academicCycle: '2026-2027',
      verifiedAt: new Date('2026-12-15T00:00:00Z'),
      scholarships: hasScholarship
        ? [
            {
              name: `${u.name.split(' ')[0]} International Merit Scholarship`,
              level: 'Bachelor & Master',
              amountRange: country === 'Australia' ? '15% – 25% Tuition' : '20% – 50% Tuition',
              automaticConsideration: idx % 2 === 0,
              deadline: '30 June 2026',
            },
          ]
        : [],
      deadlines: [
        { intake: 'September 2026', level: 'Bachelor & Master', type: idx % 2 === 0 ? 'Rolling' : 'Fixed', status: 'Open', date: '15 July 2026' },
        { intake: 'February 2027', level: 'Bachelor & Master', type: 'Rolling', status: 'Open', date: '30 November 2026' },
      ],
      routing: { studentSubmissionRoute: u.route, agentSubmissionRoute: u.route },
      courses: [
        {
          name: trackA.bachelor,
          level: 'Bachelor',
          durationMonths: 42,
          tuitionPerYear: u.tuitionBase,
          intakes: ['February 2026', 'September 2026'],
          tags,
          requirements: { minGpa, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: minIelts, conditionalEnglishScore: Math.max(5.0, minIelts - 0.5) },
        },
        {
          name: trackB.master,
          level: 'Master',
          durationMonths: 24,
          tuitionPerYear: Math.round(u.tuitionBase * 1.15),
          intakes: ['February 2026', 'September 2026'],
          tags,
          requirements: { minGpa: Number((minGpa + 0.2).toFixed(1)), gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.5, conditionalEnglishScore: 6.0 },
        },
      ],
    };
  })
);

/**
 * The 5 designated VIA_ADMIN universities with dedicated University Admin accounts
 * and pre-seeded pending applications for Super Admin forwarding tests.
 */
export const SPECIFIED_FIVE_UNI_ADMINS = [
  { uniName: 'University of Melbourne', email: 'uni_melbourne@studybuddy.com', fullName: 'University of Melbourne Admissions' },
  { uniName: 'Monash University Malaysia', email: 'uni_monash_my@studybuddy.com', fullName: 'Monash Malaysia Admissions' },
  { uniName: 'Tsinghua University', email: 'uni_tsinghua@studybuddy.com', fullName: 'Tsinghua University Admissions' },
  { uniName: 'Yonsei University', email: 'uni_yonsei@studybuddy.com', fullName: 'Yonsei University Admissions' },
  { uniName: 'Eötvös Loránd University (ELTE)', email: 'uni_elte@studybuddy.com', fullName: 'ELTE Budapest Admissions' },
];

/**
 * Generates 100 realistic Bangladeshi study-abroad students (student1 .. student100).
 * All share the same password (`StudentPass123!`) and can log in with `student1`..`student100`.
 */
export function buildRandomStudents(count = 100) {
  const firstNames = [
    'Tanvir', 'Nusrat', 'Rafi', 'Farhana', 'Mahmud',
    'Tasnim', 'Sajid', 'Maliha', 'Ashik', 'Sumaiya',
    'Nafis', 'Tanjina', 'Rakib', 'Nadia', 'Imran',
    'Sabiha', 'Tariq', 'Fariha', 'Zayed', 'Mehjabin',
    'Shafiq', 'Lamia', 'Hasib', 'Anika', 'Fahim',
  ];
  const lastNames = ['Ahmed', 'Rahman', 'Islam', 'Hossain', 'Chowdhury', 'Karim', 'Sultana', 'Hasan'];
  const countries = ['Australia', 'Malaysia', 'China', 'South Korea', 'Hungary', 'Lithuania'];
  const subjects = [
    'Computer Science & IT',
    'Software Engineering & AI',
    'Business & Administration',
    'Finance & Accounting',
    'Cybersecurity & Networking',
    'Electrical & Electronic Engineering',
  ];

  return Array.from({ length: count }, (_, idx) => {
    const isMaster = idx % 2 === 1;
    const first = firstNames[idx % firstNames.length];
    const last = lastNames[Math.floor(idx / firstNames.length) % lastNames.length];
    const targetCountry = countries[idx % countries.length];
    const gpa = isMaster ? Number((2.9 + (idx % 10) * 0.1).toFixed(2)) : Number((4.0 + (idx % 10) * 0.1).toFixed(2));
    const scale = isMaster ? 4.0 : 5.0;
    const ieltsScore = Number((5.5 + (idx % 4) * 0.5).toFixed(1));
    const funds = (targetCountry === 'Australia' ? 3500000 : 1200000) + (idx % 5) * 300000;

    return {
      email: `student${idx + 1}@studybuddy.com`,
      fullName: `${first} ${last} #${idx + 1}`,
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
        type: 'IELTS',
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
        courses: [subjects[idx % subjects.length]],
        intake: 'September 2026',
      },
    };
  });
}

/**
 * Seeds 60 universities, 120 courses, 100 students, 5 specified VIA_ADMIN university admins,
 * and pending VIA_ADMIN applications (both student-submitted and agent-submitted) into MongoDB.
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

  // Seed 100 students (student1 .. student100)
  const studentPasswordHash = await User.hashPassword('StudentPass123!');
  const studentsData = buildRandomStudents(100);
  const createdStudents = [];

  for (const s of studentsData) {
    const student = await Student.findOneAndUpdate(
      { email: s.email },
      { ...s, passwordHash: studentPasswordHash, status: 'active' },
      { upsert: true, new: true }
    );
    createdStudents.push(student);
  }

  // Seed 5 specified VIA_ADMIN University Admins
  const staffPasswordHash = await User.hashPassword('UniAdmin123!');
  const createdUniAdmins = [];

  for (const spec of SPECIFIED_FIVE_UNI_ADMINS) {
    const uni = createdUniversities.find((u) => u.name === spec.uniName);
    if (!uni) continue;
    const staff = await UniversityStaff.findOneAndUpdate(
      { email: spec.email },
      {
        email: spec.email,
        passwordHash: staffPasswordHash,
        fullName: spec.fullName,
        university: uni._id,
        department: 'International Admissions',
        status: 'active',
      },
      { upsert: true, new: true }
    );
    createdUniAdmins.push(staff);
  }

  // Seed 5 Student VIA_ADMIN Applications (one to each of the 5 specified universities)
  const createdApplications = [];
  for (let i = 0; i < SPECIFIED_FIVE_UNI_ADMINS.length; i++) {
    const uni = createdUniversities.find((u) => u.name === SPECIFIED_FIVE_UNI_ADMINS[i].uniName);
    const course = createdCourses.find((c) => String(c.university) === String(uni?._id));
    const student = createdStudents[i];
    if (!uni || !course || !student) continue;

    const existingApp = await Application.findOne({ student: student._id, university: uni._id });
    if (!existingApp) {
      const app = await Application.create({
        student: student._id,
        submittedByAgent: null,
        university: uni._id,
        course: course._id,
        intake: 'September 2026',
        routePath: 'VIA_ADMIN',
        status: 'SUBMITTED',
        aiMatchScore: 88,
        statusHistory: [
          {
            status: 'SUBMITTED',
            changedBy: student._id,
            note: 'Student application submitted via Admin Gateway (awaiting Admin forward)',
            at: new Date(),
          },
        ],
      });
      createdApplications.push(app);
    }
  }

  // Seed 1 Agent VIA_ADMIN Application to University of Melbourne (first of the 5 specified unis)
  const agent = await Agent.findOne({ email: 'agent1@studybuddy.com' });
  const melbUni = createdUniversities.find((u) => u.name === SPECIFIED_FIVE_UNI_ADMINS[0].uniName);
  const melbCourse = createdCourses.find((c) => String(c.university) === String(melbUni?._id));
  const agentLeadStudent = createdStudents[5]; // student6

  if (agent && melbUni && melbCourse && agentLeadStudent) {
    await Student.findByIdAndUpdate(agentLeadStudent._id, { createdByAgent: agent._id });
    const existingAgentApp = await Application.findOne({
      student: agentLeadStudent._id,
      university: melbUni._id,
      submittedByAgent: agent._id,
    });
    if (!existingAgentApp) {
      const agentApp = await Application.create({
        student: agentLeadStudent._id,
        submittedByAgent: agent._id,
        university: melbUni._id,
        course: melbCourse._id,
        intake: 'September 2026',
        routePath: 'VIA_ADMIN',
        status: 'SUBMITTED',
        aiMatchScore: 85,
        statusHistory: [
          {
            status: 'SUBMITTED',
            changedBy: agent._id,
            note: 'Agent application submitted via Admin Gateway (awaiting Admin forward)',
            at: new Date(),
          },
        ],
      });
      createdApplications.push(agentApp);
    }
  }

  logger.info(
    `✅ Seeded ${createdUniversities.length} unis, ${createdCourses.length} courses, ${createdStudents.length} students, ${createdUniAdmins.length} uni admins, ${createdApplications.length} VIA_ADMIN apps`
  );

  return { createdUniversities, createdCourses, createdStudents, createdUniAdmins, createdApplications };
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
