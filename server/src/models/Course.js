import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Course Schema
 * Belongs to a University. Indexed for high-volume catalog search & filtering.
 */
const courseSchema = new Schema(
  {
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['Bachelor', 'Master', 'PhD', 'Diploma'],
      required: true,
      index: true,
    },
    durationMonths: { type: Number, default: 36 },
    tuitionPerYear: { type: Number, required: true }, // in BDT (indexed below)
    currency: { type: String, default: 'BDT' },
    intakes: [{ type: String }], // e.g. ["January 2026", "September 2026"]
    tags: [{ type: String }], // e.g. ["High Job Demand", "Fast Acceptance", "Scholarships Available"]
    requirements: {
      minGpa: { type: Number, default: 2.5 },
      gpaScale: { type: Number, default: 4.0 },
      englishTest: { type: String, default: 'IELTS' },
      minEnglishScore: { type: Number, default: 6.0 },
      conditionalEnglishScore: { type: Number, default: 5.5 },
      workExperienceRequired: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

courseSchema.index({ university: 1, level: 1 });
courseSchema.index({ tuitionPerYear: 1 });

export const Course = mongoose.model('Course', courseSchema);
