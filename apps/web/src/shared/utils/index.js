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
  'Malaysia',
  'UK',
  'USA',
  'Australia',
  'Canada',
  'Europe',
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
