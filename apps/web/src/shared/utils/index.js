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

export const ARENA_HERO_IMG =
  'https://images.pexels.com/photos/5537994/pexels-photo-5537994.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';

export const ARENA_CTA_IMG =
  'https://images.pexels.com/photos/5537997/pexels-photo-5537997.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';

/**
 * Maps a destination country to its exact Arena/Pexels cityscape image.
 */
export function getCountryImage(country = '') {
  const c = String(country).toLowerCase();
  if (c.includes('malaysia'))
    return 'https://images.pexels.com/photos/4239543/pexels-photo-4239543.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('australia'))
    return 'https://images.pexels.com/photos/26834716/pexels-photo-26834716.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('finland'))
    return 'https://images.pexels.com/photos/23227693/pexels-photo-23227693.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('china'))
    return 'https://images.pexels.com/photos/40213039/pexels-photo-40213039.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('korea'))
    return 'https://images.pexels.com/photos/30997440/pexels-photo-30997440.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('hungary'))
    return 'https://images.pexels.com/photos/18815996/pexels-photo-18815996.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('lithuania'))
    return 'https://images.pexels.com/photos/20303298/pexels-photo-20303298.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  if (c.includes('uk'))
    return 'https://images.pexels.com/photos/18815996/pexels-photo-18815996.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';
  return ARENA_HERO_IMG;
}
