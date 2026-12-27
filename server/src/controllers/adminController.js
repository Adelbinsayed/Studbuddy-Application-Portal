import { Application } from '../models/Application.js';
import { University } from '../models/University.js';
import { User, Student, Agent, UniversityStaff } from '../models/User.js';
import { Commission } from '../models/Commission.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';
import { sendEmail } from '../config/email.js';
import { isValidStatusTransition } from '../services/routingService.js';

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
      .populate('course', 'name level tuitionPerYear currency requirements')
      .populate('student', 'studentId fullName email phone nationality passportNumber academicHistory englishTest financials preferences')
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

    if (!isValidStatusTransition(app.status, 'UNDER_REVIEW')) {
      throw new ApiError(422, `Cannot forward application from status ${app.status}`);
    }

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
 * Submit Offer Letter Directly by Super Admin (e.g., Non-Partner University for Agent or Direct Student)
 * POST /api/admin/applications/:id/submit-offer
 */
export async function submitOfferByAdmin(req, res, next) {
  try {
    const { offerLetterUrl, note, scholarshipNote } = req.body;
    const app = await Application.findById(req.params.id)
      .populate('student', 'fullName email')
      .populate('university', 'name');

    if (!app) throw new ApiError(404, 'Application not found');

    const beforeState = app.status;
    app.status = 'OFFER_RECEIVED';
    if (offerLetterUrl !== undefined) {
      app.offerLetterUrl = offerLetterUrl;
    }
    app.statusHistory.push({
      status: 'OFFER_RECEIVED',
      changedBy: req.user._id,
      note:
        note ||
        `Offer letter submitted by StudyBuddy Admin${scholarshipNote ? ` (${scholarshipNote})` : ''}`,
      at: new Date(),
    });

    await app.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'ADMIN_SUBMIT_OFFER',
      targetEntity: 'Application',
      targetId: app._id,
      beforeState: { status: beforeState },
      afterState: { status: 'OFFER_RECEIVED', offerLetterUrl: app.offerLetterUrl },
      note: `Admin submitted offer letter for ${app.student?.fullName} (${app.university?.name})`,
    });

    sendEmail({
      to: app.student?.email || 'student@example.com',
      subject: `Offer Letter Received: ${app.university?.name}`,
      html: `<h3>Offer Letter Received</h3><p>Your offer letter from <strong>${app.university?.name}</strong> is ready in your portal.${scholarshipNote ? ` Note: ${scholarshipNote}` : ''}</p>`,
    });

    return successResponse(res, app, 'Offer letter submitted successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get All Students for Super Admin Dashboard (Search/Sort/Filter)
 * GET /api/admin/students
 */
export async function getAllStudentsAdmin(req, res, next) {
  try {
    const students = await Student.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(res, students, 'Students fetched successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get Full Student Profile & Applications for Super Admin
 * GET /api/admin/students/:id
 */
export async function getStudentByIdAdmin(req, res, next) {
  try {
    const student = await Student.findById(req.params.id).select('-passwordHash').lean();
    if (!student) throw new ApiError(404, 'Student not found');

    const applications = await Application.find({ student: student._id })
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear')
      .populate('submittedByAgent', 'agencyName email')
      .sort({ updatedAt: -1 })
      .lean();

    return successResponse(res, { student, applications }, 'Student details fetched');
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
    if (!['active', 'pending', 'suspended'].includes(status)) {
      throw new ApiError(400, 'Invalid account status');
    }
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
    if (!['PENDING', 'APPROVED', 'PAID', 'REJECTED'].includes(status)) {
      throw new ApiError(400, 'Invalid commission status');
    }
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

/**
 * Create / Invite a University Staff Admin linked to a University (FR-UNI-01)
 * POST /api/admin/universities/:id/staff
 */
export async function createUniversityStaff(req, res, next) {
  try {
    const { email, password, fullName, department } = req.body;
    if (!email || !password || !fullName) {
      throw new ApiError(400, 'Email, password, and fullName are required');
    }

    const university = await University.findById(req.params.id);
    if (!university) throw new ApiError(404, 'University not found');

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) throw new ApiError(409, 'An account with this email already exists');

    const passwordHash = await User.hashPassword(password);
    const staff = await UniversityStaff.create({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      university: university._id,
      department: department || 'International Admissions',
      status: 'active',
    });

    if (Array.isArray(university.contactUserIds)) {
      university.contactUserIds.push(staff._id);
      await university.save();
    }

    await AuditLog.create({
      actor: req.user._id,
      action: 'CREATE_UNIVERSITY_STAFF',
      targetEntity: 'User',
      targetId: staff._id,
      afterState: { email: staff.email, university: university._id },
      note: `Created staff account for ${university.name}`,
    });

    const staffObj = staff.toObject();
    delete staffObj.passwordHash;

    return successResponse(res, staffObj, 'University staff account created successfully', 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Forward University Decision/Offer back to Student (VIA_ADMIN mediation, FR-ADM-05)
 * POST /api/admin/applications/:id/forward-to-student
 */
export async function forwardOfferToStudent(req, res, next) {
  try {
    const app = await Application.findById(req.params.id)
      .populate('student', 'fullName email')
      .populate('university', 'name');

    if (!app) throw new ApiError(404, 'Application not found');

    app.statusHistory.push({
      status: app.status,
      changedBy: req.user._id,
      note: req.body.note || `Admin forwarded ${app.status} decision from ${app.university?.name} to student`,
      at: new Date(),
    });
    await app.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'FORWARD_TO_STUDENT',
      targetEntity: 'Application',
      targetId: app._id,
      afterState: { status: app.status },
      note: `Forwarded ${app.status} decision to ${app.student?.email}`,
    });

    sendEmail({
      to: app.student?.email || 'student@example.com',
      subject: `Update from ${app.university?.name}: ${app.status}`,
      html: `<h3>Your application status is now ${app.status}</h3><p>Log in to StudyBuddy to view details.</p>`,
    });

    return successResponse(res, app, 'Decision forwarded to student successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Set Student-level Routing Override (FR-ADM-03 / FR-RTE-02)
 * PATCH /api/admin/students/:id/routing-override
 */
export async function updateStudentRoutingOverride(req, res, next) {
  try {
    const { routingOverride } = req.body;
    if (!['DEFAULT', 'DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'].includes(routingOverride)) {
      throw new ApiError(400, 'Invalid routingOverride value');
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { routingOverride },
      { new: true }
    ).select('-passwordHash');

    if (!student) throw new ApiError(404, 'Student not found');

    await AuditLog.create({
      actor: req.user._id,
      action: 'UPDATE_STUDENT_ROUTING_OVERRIDE',
      targetEntity: 'User',
      targetId: student._id,
      afterState: { routingOverride },
      note: `Student routingOverride set to ${routingOverride}`,
    });

    return successResponse(res, student, 'Student routing override updated');
  } catch (error) {
    next(error);
  }
}

/**
 * Update or Approve University Routing Switches (FR-ADM-03 / FR-RTE-02)
 * PATCH /api/admin/universities/:id/routing
 */
export async function updateUniversityRouting(req, res, next) {
  try {
    const { studentSubmissionRoute, agentSubmissionRoute } = req.body;
    const valid = ['DIRECT_TO_UNIVERSITY', 'VIA_ADMIN'];
    if (
      (studentSubmissionRoute && !valid.includes(studentSubmissionRoute)) ||
      (agentSubmissionRoute && !valid.includes(agentSubmissionRoute))
    ) {
      throw new ApiError(400, 'Invalid routing mode');
    }

    const existing = await University.findById(req.params.id);
    if (!existing) throw new ApiError(404, 'University not found');

    const nextRouting = {
      studentSubmissionRoute: studentSubmissionRoute || existing.pendingRoutingRequest?.studentSubmissionRoute || existing.routing?.studentSubmissionRoute || 'VIA_ADMIN',
      agentSubmissionRoute: agentSubmissionRoute || existing.pendingRoutingRequest?.agentSubmissionRoute || existing.routing?.agentSubmissionRoute || 'VIA_ADMIN',
    };

    const university = await University.findByIdAndUpdate(
      req.params.id,
      { routing: nextRouting, pendingRoutingRequest: null },
      { new: true }
    );

    await AuditLog.create({
      actor: req.user._id,
      action: 'UPDATE_UNIVERSITY_ROUTING',
      targetEntity: 'University',
      targetId: university._id,
      afterState: nextRouting,
      note: `Updated routing for ${university.name}`,
    });

    return successResponse(res, university, 'University routing updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get System-Wide Analytics Summary (FR-ADM-09)
 * GET /api/admin/analytics
 */
export async function getAnalytics(req, res, next) {
  try {
    const [apps, totalUniversities, totalStudents, pendingAccounts] = await Promise.all([
      Application.find().lean(),
      University.countDocuments({ isActive: true }),
      Student.countDocuments(),
      User.countDocuments({ status: 'pending' }),
    ]);

    const byStatus = {};
    const byRoutePath = {};
    for (const app of apps) {
      byStatus[app.status] = (byStatus[app.status] || 0) + 1;
      byRoutePath[app.routePath] = (byRoutePath[app.routePath] || 0) + 1;
    }

    return successResponse(
      res,
      {
        totalApplications: apps.length,
        totalUniversities,
        totalStudents,
        pendingAccounts,
        byStatus,
        byRoutePath,
      },
      'Admin analytics fetched successfully'
    );
  } catch (error) {
    next(error);
  }
}
