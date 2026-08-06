import { Commission } from '../models/Commission.js';
import { logger } from '../utils/logger.js';

/**
 * Commission Service
 * Automatically generates a commission entry when an agent's application reaches OFFER_RECEIVED or ENROLLED.
 */
export async function triggerCommissionEntry({ application, agentId, amountBDT = 50000 }) {
  try {
    if (!agentId) return null;

    // Check if commission already exists for this application
    const existing = await Commission.findOne({ application: application._id });
    if (existing) return existing;

    const commission = await Commission.create({
      agent: agentId,
      student: application.student,
      application: application._id,
      university: application.university,
      amountBDT,
      status: 'PENDING',
      claimStatus: 'UNCLAIMED',
      note: 'Auto-generated commission upon Offer Received stage',
    });

    logger.info(`💰 Created commission ৳${amountBDT} for Agent ${agentId} on App ${application._id}`);
    return commission;
  } catch (error) {
    logger.error(`❌ Error creating commission entry: ${error.message}`);
    return null;
  }
}
