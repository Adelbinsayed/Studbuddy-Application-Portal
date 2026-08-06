import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Audit Log Schema
 * Records all system-critical admin actions, routing changes, forwarding, and account approvals.
 * Immutable append-only collection.
 */
const auditLogSchema = new Schema(
  {
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    }, // e.g. 'FORWARD_APPLICATION', 'UPDATE_ROUTING', 'APPROVE_ACCOUNT', 'APPROVE_COMMISSION'
    targetEntity: {
      type: String,
      required: true,
    }, // e.g. 'Application', 'University', 'User', 'Commission'
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    beforeState: { type: Schema.Types.Mixed },
    afterState: { type: Schema.Types.Mixed },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
