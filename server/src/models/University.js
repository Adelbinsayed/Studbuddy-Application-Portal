import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * University Schema
 * Defines institution profile and routing engine switches.
 * Default routing for both student and agent submissions is VIA_ADMIN.
 */
const universitySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
      index: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      index: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    location: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    logoUrl: { type: String, default: '' },
    bannerUrl: { type: String, default: '' },
    description: { type: String, default: '' },
    livingCostEstimateMonthly: { type: Number, default: 0 }, // in BDT or local currency
    currency: { type: String, default: 'BDT' },
    institutionType: { type: String, enum: ['Public', 'Private'], default: 'Public' },
    acceptanceRate: { type: Number, default: 65 },
    applicationFeeBDT: { type: Number, default: 0, index: true },
    avgProcessingDays: { type: Number, default: 14 },
    postStudyWorkAvailable: { type: Boolean, default: true },
    officialWebsite: { type: String, default: '' },
    academicCycle: { type: String, default: '2026-2027' },
    verifiedAt: { type: Date, default: Date.now },
    scholarships: [
      {
        name: { type: String, required: true },
        level: { type: String, default: 'All Levels' },
        amountRange: { type: String, default: 'Up to 30% Tuition' },
        automaticConsideration: { type: Boolean, default: true },
        deadline: { type: String, default: 'Rolling' },
      },
    ],
    deadlines: [
      {
        intake: { type: String, required: true },
        level: { type: String, default: 'All Levels' },
        type: { type: String, enum: ['Rolling', 'Fixed'], default: 'Rolling' },
        status: { type: String, enum: ['Open', 'Waitlist', 'Closed'], default: 'Open' },
        date: { type: String, default: 'Rolling Admissions' },
      },
    ],
    selfManageCatalog: { type: Boolean, default: false },
    routing: {
      studentSubmissionRoute: {
        type: String,
        enum: ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'],
        default: 'VIA_ADMIN',
      },
      agentSubmissionRoute: {
        type: String,
        enum: ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'],
        default: 'VIA_ADMIN',
      },
    },
    pendingRoutingRequest: {
      studentSubmissionRoute: { type: String, enum: ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'] },
      agentSubmissionRoute: { type: String, enum: ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'] },
      requestedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      requestedAt: { type: Date },
    },
    contactUserIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

universitySchema.index({ country: 1, isActive: 1 });

export const University = mongoose.model('University', universitySchema);
