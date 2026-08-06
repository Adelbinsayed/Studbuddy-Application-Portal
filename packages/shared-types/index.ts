/**
 * Core User and Authentication Types for StudyBuddy
 */

export type Role = 'guest' | 'student' | 'agent' | 'university' | 'admin';

export type UserStatus = 'pending' | 'active' | 'suspended';

export interface User {
  _id: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProfile {
  _id: string;
  email: string;
  role: 'student';
  fullName: string;
  phone?: string;
  nationality?: string;
  passportNumber?: string;
  academicHistory: AcademicRecord[];
  englishTest?: EnglishTestRecord;
  financials?: FinancialRecord;
  preferences?: PreferenceRecord;
  createdByAgent?: string | null;
  routingOverride?: 'DEFAULT' | 'DIRECT_TO_UNIVERSITY' | 'VIA_ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface AcademicRecord {
  level: 'SSC' | 'HSC' | 'O-Level' | 'A-Level' | 'Bachelor' | 'Masters' | 'Diploma';
  institution: string;
  gpa: number;
  scale: number; // 4.0 or 5.0
  graduationYear: number;
}

export interface EnglishTestRecord {
  type: 'IELTS' | 'TOEFL' | 'PTE' | 'Duolingo';
  score: number;
  testDate?: string;
}

export interface FinancialRecord {
  sponsorType: 'self' | 'family' | 'scholarship' | 'loan';
  proofOfFundsAmount: number; // BDT
  currency: 'BDT';
}

export interface PreferenceRecord {
  countries: string[];
  courses: string[];
  intake?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
