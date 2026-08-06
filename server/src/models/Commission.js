import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Commission Ledger Schema
 * Tracks agency commission earnings per enrolled/offered student application.
 */
const commissionSchema = new Schema(
  {
    agent: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: true,
    },
    amountBDT: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'PAID', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    claimStatus: {
      type: String,
      enum: ['UNCLAIMED', 'CLAIMED', 'DISBURSED'],
      default: 'UNCLAIMED',
    },
    note: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

commissionSchema.index({ agent: 1, status: 1 });

export const Commission = mongoose.model('Commission', commissionSchema);
