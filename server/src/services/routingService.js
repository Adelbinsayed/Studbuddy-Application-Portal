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
