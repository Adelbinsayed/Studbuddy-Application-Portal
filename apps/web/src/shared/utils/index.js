/**
 * Shared utility functions and constants for StudyBuddy.
 * Platform-agnostic (React Native and Web ready).
 */

export function formatBDT(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '৳0';
  return `৳${new Intl.NumberFormat('en-BD').format(amount)}`;
}

export const ACADEMIC_LEVELS = [
  'SSC',
  'HSC',
  'O-Level',
  'A-Level',
  'Bachelor',
  'Masters',
  'Diploma',
];

export const ENGLISH_TESTS = ['IELTS', 'TOEFL', 'PTE', 'Duolingo'];

export const DESTINATIONS = [
  'Australia',
  'Malaysia',
  'China',
  'South Korea',
  'Hungary',
  'Lithuania',
  'Finland',
  'UK',
  'New Zealand',
];

export const SUBJECTS = [
  'Computer Science & IT',
  'Software Engineering & AI',
  'Business & Administration',
  'Finance & Accounting',
  'Electrical & Electronic Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Medicine & Public Health',
  'Cybersecurity & Networking',
  'Hospitality & Tourism',
  'Law & Legal Studies',
  'Graphic Design & Architecture',
];

export const VISA_COUNTRIES = [
  { name: 'Malaysia', code: 'Malaysia', flag: '🇲🇾' },
  { name: 'UK', code: 'UK', flag: '🇬🇧' },
  { name: 'Australia', code: 'Australia', flag: '🇦🇺' },
  { name: 'New Zealand', code: 'Newzeland', flag: '🇳🇿' },
  { name: 'China', code: 'China', flag: '🇨🇳' },
  { name: 'South Korea', code: 'SouthKorea', flag: '🇰🇷' },
  { name: 'Hungary', code: 'Hungary', flag: '🇭🇺' },
  { name: 'Lithuania', code: 'Lithuania', flag: '🇱🇹' },
  { name: 'Finland', code: 'Finland', flag: '🇫🇮' },
];

export const APPLICATION_STATUS = {
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  DOCS_REQUESTED: 'DOCS_REQUESTED',
  OFFER_RECEIVED: 'OFFER_RECEIVED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  VISA_STAGE: 'VISA_STAGE',
  ENROLLED: 'ENROLLED',
  WITHDRAWN: 'WITHDRAWN',
};

/**
 * Maps a destination country to its local campus/cityscape image asset.
 */
export function getCountryImage(country = '') {
  const c = String(country).toLowerCase();
  if (c.includes('australia')) return '/images/dest-australia.jpg';
  if (c.includes('malaysia')) return '/images/dest-malaysia.jpg';
  if (c.includes('finland')) return '/images/dest-finland.jpg';
  if (c.includes('china') || c.includes('korea')) return '/images/dest-asia.jpg';
  if (c.includes('hungary') || c.includes('lithuania')) return '/images/dest-europe.jpg';
  return '/images/hero-students.jpg';
}
