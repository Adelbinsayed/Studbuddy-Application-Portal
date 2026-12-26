/**
 * Core Routing Engine Service
 * Determines whether an application travels directly to the university or via Admin mediation.
 * Pure function — 0 side effects — fully unit tested against truth table.
 *
 * @param {Object} params
 * @param {string} params.submitterRole - 'student' | 'agent'
 * @param {Object} params.university - University document containing routing flags
 * @param {Object} [params.student] - Optional Student profile for admin routing override
 * @returns {'DIRECT_TO_UNIVERSITY' | 'VIA_ADMIN'}
 */
export function decideRoute({ submitterRole, university = {}, student = {} }) {
  // Rule 1: Student-level Admin Override always wins (FR-RTE-02)
  if (student?.routingOverride && student.routingOverride !== 'DEFAULT') {
    return student.routingOverride;
  }

  const universityRouting = university.routing || {};

  // Rule 2: Check submitter role routing flags
  if (submitterRole === 'agent') {
    return universityRouting.agentSubmissionRoute || 'VIA_ADMIN';
  }

  // Default for student submissions
  return universityRouting.studentSubmissionRoute || 'VIA_ADMIN';
}

/**
 * Allowed application pipeline status transitions.
 * Prevents skipping critical stages (e.g., ENROLLED before OFFER_RECEIVED).
 */
export const ALLOWED_STATUS_TRANSITIONS = {
  SUBMITTED: ['UNDER_REVIEW', 'DOCS_REQUESTED', 'REJECTED', 'WITHDRAWN'],
  UNDER_REVIEW: ['DOCS_REQUESTED', 'OFFER_RECEIVED', 'REJECTED', 'WITHDRAWN'],
  DOCS_REQUESTED: ['UNDER_REVIEW', 'OFFER_RECEIVED', 'REJECTED', 'WITHDRAWN'],
  OFFER_RECEIVED: ['ACCEPTED', 'REJECTED', 'VISA_STAGE', 'WITHDRAWN'],
  ACCEPTED: ['VISA_STAGE', 'ENROLLED', 'WITHDRAWN'],
  VISA_STAGE: ['ENROLLED', 'REJECTED', 'WITHDRAWN'],
  REJECTED: [],
  ENROLLED: [],
  WITHDRAWN: [],
};

/**
 * Validates whether an application can transition from currentStatus to nextStatus.
 *
 * @param {string} currentStatus
 * @param {string} nextStatus
 * @returns {boolean}
 */
export function isValidStatusTransition(currentStatus, nextStatus) {
  if (!currentStatus || !nextStatus) return false;
  if (currentStatus === nextStatus) return true;
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}
