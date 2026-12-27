import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema } = mongoose;

/**
 * Base User Schema
 * Role-specific fields are added via discriminators (Student, Agent, UniversityStaff).
 */
const userSchema = new Schema(
  {
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'agent', 'university', 'admin'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'suspended'],
      default: 'active',
    },
  },
  { discriminatorKey: 'role', timestamps: true }
);

/**
 * Instance method to compare plain password with stored hash
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

/**
 * Static helper to hash passwords before saving
 */
userSchema.statics.hashPassword = async function (password) {
  const salt = await bcrypt.genSalt(12);
  return await bcrypt.hash(password, salt);
};

export const User = mongoose.model('User', userSchema);

/**
 * Generates a unique StudyBuddy Student ID (e.g. SB-26-482910)
 */
export function generateStudentId() {
  const yr = String(new Date().getFullYear()).slice(-2);
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SB-${yr}-${rand}`;
}

/**
 * Student Discriminator Schema
 */
export const Student = User.discriminator(
  'student',
  new Schema({
    studentId: { type: String, unique: true, sparse: true, index: true },
    fullName: { type: String, required: true },
    phone: { type: String },
    nationality: { type: String, default: 'Bangladeshi' },
    passportNumber: { type: String },
    dob: { type: String },
    gender: { type: String, default: 'Male' },
    maritalStatus: { type: String, default: 'Unmarried' },
    presentAddress: { type: String },
    academicHistory: [
      {
        level: { type: String },
        institution: String,
        gpa: Number,
        scale: Number,
        graduationYear: Number,
        group: String,
        board: String,
      },
    ],
    workExperience: {
      company: String,
      designation: String,
      experienceYears: Number,
    },
    englishTest: {
      type: { type: String },
      score: Number,
      scoreBand: String,
      testDate: Date,
    },
    financials: {
      sponsorType: { type: String, default: 'family' },
      proofOfFundsAmount: Number,
      currency: { type: String, default: 'BDT' },
    },
    preferences: {
      countries: [String],
      courses: [String],
      targetCity: String,
      preferredInstitute: String,
      instituteType: String,
      studyLevel: String,
      sessionMonth: String,
      sessionYear: String,
      preferredSubjects: [String],
      intake: String,
    },
    crmMetadata: {
      assignedCounselor: { type: String, default: 'Md Nayeem Uddin' },
      referralPartner: String,
      source: String,
      followUpStatus: { type: String, default: 'New Lead' },
      priority: { type: String, default: 'Normal' },
      nextFollowUpDate: String,
      nextFollowUpTime: String,
      counselorNotes: String,
      followUpHistory: [
        {
          date: String,
          counselor: String,
          note: String,
          addedAt: { type: Date, default: Date.now },
        },
      ],
    },
    createdByAgent: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    routingOverride: {
      type: String,
      enum: ['DEFAULT', 'DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'],
      default: 'DEFAULT',
    },
  })
);

/**
 * Agent Discriminator Schema
 */
export const Agent = User.discriminator(
  'agent',
  new Schema({
    agencyName: { type: String, required: true },
    contactPerson: { type: String },
    phone: { type: String },
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
  })
);

/**
 * University Staff Discriminator Schema
 */
export const UniversityStaff = User.discriminator(
  'university',
  new Schema({
    fullName: { type: String, required: true },
    university: { type: Schema.Types.ObjectId, ref: 'University' },
    title: String,
  })
);

/**
 * Admin Discriminator Schema
 */
export const Admin = User.discriminator(
  'admin',
  new Schema({
    fullName: { type: String, required: true, default: 'Super Admin' },
  })
);
