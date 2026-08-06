import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Service Listing Schema
 * Ancillary student services: Hostel/Housing, Overseas Health Insurance, Airport Pickup, Local SIM Card.
 */
const serviceListingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['housing', 'hostel', 'insurance', 'pickup', 'sim'],
      required: true,
      index: true,
    },
    country: {
      type: String,
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    priceBDT: { type: Number, default: 0 },
    providerName: { type: String, required: true },
    contactPhone: { type: String, default: '+8801805758888' },
    imageUrl: { type: String, default: '' },
    isFreeTier: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ServiceListing = mongoose.model('ServiceListing', serviceListingSchema);
