/**
 * Shared utility functions and constants for StudyBuddy.
 * Platform-agnostic (React Native and Web ready).
 */

/**
 * Formats a number into Bangladeshi Taka (BDT ৳)
 * @param {number} amount - Amount in BDT
 * @returns {string} Formatted string e.g. "৳1,50,000"
 */
export function formatBDT(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '৳0';
  return `৳${new Intl.NumberFormat('en-BD').format(amount)}`;
}

/**
 * Supported Academic Levels in Bangladesh
 */
export const ACADEMIC_LEVELS = [
  'SSC',
  'HSC',
  'O-Level',
  'A-Level',
  'Bachelor',
  'Masters',
  'Diploma',
];

/**
 * Supported English Proficiency Tests
 */
export const ENGLISH_TESTS = ['IELTS', 'TOEFL', 'PTE', 'Duolingo'];

/**
 * Priority Destinations for StudyBuddy
 */
export const DESTINATIONS = [
  'Malaysia',
  'UK',
  'USA',
  'Australia',
  'Canada',
  'Europe',
];

/**
 * Application Status Constants
 */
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
