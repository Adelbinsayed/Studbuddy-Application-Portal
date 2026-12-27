import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Generates a unique StudyBuddy Application ID (e.g. SB-APP-26-482910)
 */
export function generateApplicationId() {
  const yr = String(new Date().getFullYear()).slice(-2);
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SB-APP-${yr}-${rand}`;
}

/**
 * Application Pipeline Schema
 * Central pipeline object. Preserves original routePath travel history.
 */
const applicationSchema = new Schema(
  {
    applicationId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    submittedByAgent: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: true,
      index: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    intake: {
      type: String,
      required: true,
    },
    routePath: {
      type: String,
      enum: ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'],
      required: true,
    },
    status: {
      type: String,
      enum: [
        'SUBMITTED',
        'UNDER_REVIEW',
        'DOCS_REQUESTED',
        'OFFER_RECEIVED',
        'ACCEPTED',
        'REJECTED',
        'VISA_STAGE',
        'ENROLLED',
        'WITHDRAWN',
      ],
      default: 'SUBMITTED',
      index: true,
    },
    documents: [
      {
        name: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    offerLetter: {
      fileUrl: String,
      type: { type: String, enum: ['conditional', 'unconditional'] },
      scholarshipAmount: { type: Number, default: 0 }, // in BDT
      deadline: Date,
      issuedAt: Date,
    },
    statusHistory: [
      {
        status: String,
        changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],
    aiMatchScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ university: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
