import { Application } from '../models/Application.js';
import { University } from '../models/University.js';
import { User, Agent, UniversityStaff } from '../models/User.js';
import { Commission } from '../models/Commission.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { sendEmail } from '../config/email.js';

/**
 * Get ALL Applications Across Entire System (Admin Central Inbox)
 * GET /api/admin/applications
 */
export async function getAllApplications(req, res, next) {
  try {
    const { status, routePath, universityId, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (routePath) query.routePath = routePath;
    if (universityId) query.university = universityId;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Application.countDocuments(query);

    const applications = await Application.find(query)
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear')
      .populate('student', 'fullName email phone')
      .populate('submittedByAgent', 'agencyName contactPerson')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    return paginatedResponse(res, applications, total, page, limit);
  } catch (error) {
    next(error);
  }
}

/**
 * Forward Application to University Admissions (Admin Gateway Verification)
 * POST /api/admin/applications/:id/forward-to-university
 */
export async function forwardApplicationToUniversity(req, res, next) {
  try {
    const app = await Application.findById(req.params.id)
      .populate('student', 'fullName email')
      .populate('university', 'name');

    if (!app) throw new ApiError(404, 'Application not found');

    const beforeState = app.status;
    app.status = 'UNDER_REVIEW';
    app.statusHistory.push({
      status: 'UNDER_REVIEW',
      changedBy: req.user._id,
      note: 'Verified by StudyBuddy Admin & forwarded to University Admissions',
      at: new Date(),
    });

    await app.save();

    // Create Audit Log Entry
    await AuditLog.create({
      actor: req.user._id,
      action: 'FORWARD_APPLICATION',
      targetEntity: 'Application',
      targetId: app._id,
      beforeState: { status: beforeState },
      afterState: { status: 'UNDER_REVIEW' },
      note: `Forwarded application ${app._id} to ${app.university?.name}`,
    });

    // Send non-blocking Ethereal email notification to student
    sendEmail({
      to: app.student?.email || 'student@example.com',
      subject: `Application Forwarded: ${app.university?.name}`,
      html: `<h3>Your application has been verified by Admin and forwarded!</h3><p>Status: Under Review by ${app.university?.name}</p>`,
    });

    return successResponse(res, app, 'Application forwarded to university admissions');
  } catch (error) {
    next(error);
  }
}

/**
 * Get Pending Accounts Queue (Agents & University Staff)
 * GET /api/admin/accounts
 */
export async function getPendingAccounts(req, res, next) {
  try {
    const users = await User.find({ status: 'pending' })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(res, users, 'Pending accounts queue fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Approve or Suspend User Account
 * PATCH /api/admin/accounts/:id/approve
 */
export async function approveAccount(req, res, next) {
  try {
    const { status = 'active' } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-passwordHash');

    if (!user) throw new ApiError(404, 'User account not found');

    await AuditLog.create({
      actor: req.user._id,
      action: 'APPROVE_ACCOUNT',
      targetEntity: 'User',
      targetId: user._id,
      afterState: { status },
      note: `Account ${user.email} updated to ${status}`,
    });

    sendEmail({
      to: user.email,
      subject: `Account Status Update: ${status.toUpperCase()}`,
      html: `<h3>Your StudyBuddy account status is now ${status}.</h3>`,
    });

    return successResponse(res, user, `Account status updated to ${status}`);
  } catch (error) {
    next(error);
  }
}

/**
 * Get All Commission Claims across system
 * GET /api/admin/commissions
 */
export async function getAllCommissions(req, res, next) {
  try {
    const commissions = await Commission.find()
      .populate('agent', 'agencyName contactPerson email')
      .populate('student', 'fullName email')
      .populate('university', 'name country')
      .populate('application', 'status intake')
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(res, commissions, 'All commissions fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Approve or Reject Commission Claim
 * PATCH /api/admin/commissions/:id/approve
 */
export async function approveCommission(req, res, next) {
  try {
    const { status = 'APPROVED', note } = req.body;
    const commission = await Commission.findById(req.params.id);

    if (!commission) throw new ApiError(404, 'Commission record not found');

    const beforeState = commission.status;
    commission.status = status;
    if (note) commission.note = note;
    await commission.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'APPROVE_COMMISSION',
      targetEntity: 'Commission',
      targetId: commission._id,
      beforeState: { status: beforeState },
      afterState: { status },
      note: `Commission ${commission._id} updated to ${status}`,
    });

    return successResponse(res, commission, `Commission status updated to ${status}`);
  } catch (error) {
    next(error);
  }
}

/**
 * Get Audit Logs List
 * GET /api/admin/audit-logs
 */
export async function getAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find()
      .populate('actor', 'fullName email role')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return successResponse(res, logs, 'Audit logs fetched successfully');
  } catch (error) {
    next(error);
  }
}
