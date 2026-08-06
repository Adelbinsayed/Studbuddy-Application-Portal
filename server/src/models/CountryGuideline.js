import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Country Guideline Schema
 * Visa guidelines, document checklists, and processing estimates per destination country.
 */
const countryGuidelineSchema = new Schema(
  {
    country: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    visaProcessSummary: { type: String, required: true },
    documentChecklist: [{ type: String }],
    estimatedProcessingTime: { type: String, default: '4-8 Weeks' },
    livingCostSummary: { type: String, default: '' },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const CountryGuideline = mongoose.model('CountryGuideline', countryGuidelineSchema);
