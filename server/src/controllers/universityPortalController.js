import { Application } from '../models/Application.js';
import { University } from '../models/University.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';
import { triggerCommissionEntry } from '../services/commissionService.js';
import { isValidStatusTransition } from '../services/routingService.js';

/**
 * Ensures university staff can only access/modify applications belonging to their own university
 * and cannot act on unforwarded VIA_ADMIN applications.
 */
function assertUniversityAccess(app, user) {
  if (user.role === 'university') {
    if (!user.university) {
      throw new ApiError(403, 'No university linked to staff account');
    }
    if (String(app.university) !== String(user.university)) {
      throw new ApiError(403, 'Unauthorized access to another university application');
    }
    if (app.routePath === 'VIA_ADMIN' && app.status === 'SUBMITTED') {
      throw new ApiError(403, 'Application is pending Super Admin verification before university review');
    }
  }
}

/**
 * Get Applications routed to authenticated University Staff's university
 * GET /api/university-portal/applications
 * STRICT DATA ISOLATION: Staff only see applications for THEIR university,
 * and VIA_ADMIN applications remain hidden until forwarded by Admin.
 */
export async function getUniversityInbox(req, res, next) {
  try {
    const user = req.user;
    const uniId = user.university || (user.role === 'admin' ? req.query.universityId : null);

    if (!uniId) {
      throw new ApiError(403, 'No university linked to staff account');
    }

    const query = {
      university: uniId,
      $or: [
        { routePath: 'DIRECT_TO_UNIVERSITY' },
        { status: { $ne: 'SUBMITTED' } },
      ],
    };

    const applications = await Application.find(query)
      .populate('course', 'name level tuitionPerYear currency requirements')
      .populate('student', 'studentId fullName email phone nationality academicHistory englishTest financials preferences')
      .populate('submittedByAgent', 'agencyName contactPerson phone')
      .sort({ updatedAt: -1 })
      .lean();

    return successResponse(res, applications, 'University application inbox fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Update Application Status by University Staff
 * PATCH /api/university-portal/applications/:id/status
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { status, note } = req.body;
    if (!status) throw new ApiError(400, 'New status is required');

    const app = await Application.findById(req.params.id);
    if (!app) throw new ApiError(404, 'Application not found');

    assertUniversityAccess(app, req.user);

    if (!isValidStatusTransition(app.status, status)) {
      throw new ApiError(422, `Invalid status transition from ${app.status} to ${status}`);
    }

    const oldStatus = app.status;
    app.status = status;
    app.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: note || `Status updated from ${oldStatus} to ${status} by University Admissions`,
      at: new Date(),
    });

    await app.save();

    // Trigger commission if offer issued and submitted by an agent
    if (status === 'OFFER_RECEIVED' && app.submittedByAgent) {
      await triggerCommissionEntry({
        application: app,
        agentId: app.submittedByAgent,
        amountBDT: 50000,
      });
    }

    return successResponse(res, app, `Application status updated to ${status}`);
  } catch (error) {
    next(error);
  }
}

/**
 * Issue Offer Letter to Student
 * POST /api/university-portal/applications/:id/offer-letter
 */
export async function issueOfferLetter(req, res, next) {
  try {
    const { fileUrl, type = 'unconditional', scholarshipAmount = 0, deadline } = req.body;
    if (!fileUrl) throw new ApiError(400, 'Offer letter PDF URL is required');

    const app = await Application.findById(req.params.id);
    if (!app) throw new ApiError(404, 'Application not found');

    assertUniversityAccess(app, req.user);

    if (!isValidStatusTransition(app.status, 'OFFER_RECEIVED')) {
      throw new ApiError(422, `Cannot issue offer letter from status ${app.status}`);
    }

    app.offerLetter = {
      fileUrl,
      type,
      scholarshipAmount: Number(scholarshipAmount) || 0,
      deadline: deadline ? new Date(deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
      issuedAt: new Date(),
    };

    app.status = 'OFFER_RECEIVED';
    app.statusHistory.push({
      status: 'OFFER_RECEIVED',
      changedBy: req.user._id,
      note: `Official ${type} offer letter issued with ৳${scholarshipAmount} scholarship`,
      at: new Date(),
    });

    await app.save();

    if (app.submittedByAgent) {
      await triggerCommissionEntry({
        application: app,
        agentId: app.submittedByAgent,
        amountBDT: 50000,
      });
    }

    return successResponse(res, app, 'Offer letter issued successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Update University Routing Settings
 * PATCH /api/university-portal/settings/routing
 */
export async function updateRoutingSettings(req, res, next) {
  try {
    const { studentSubmissionRoute, agentSubmissionRoute } = req.body;
    const uniId = req.user.university || (req.user.role === 'admin' ? req.body.universityId : null);

    if (!uniId) throw new ApiError(403, 'No university linked to staff account');

    // Only Admin can mutate routing switches directly; University submits a request (FR-RTE-02)
    if (req.user.role === 'university') {
      const university = await University.findByIdAndUpdate(
        uniId,
        {
          pendingRoutingRequest: {
            studentSubmissionRoute: studentSubmissionRoute || 'VIA_ADMIN',
            agentSubmissionRoute: agentSubmissionRoute || 'VIA_ADMIN',
            requestedBy: req.user._id,
            requestedAt: new Date(),
          },
        },
        { new: true }
      );
      return successResponse(res, university, 'Routing change request submitted for Admin confirmation');
    }

    const university = await University.findByIdAndUpdate(
      uniId,
      {
        'routing.studentSubmissionRoute': studentSubmissionRoute || 'VIA_ADMIN',
        'routing.agentSubmissionRoute': agentSubmissionRoute || 'VIA_ADMIN',
        pendingRoutingRequest: null,
      },
      { new: true }
    );

    return successResponse(res, university, 'University routing settings updated');
  } catch (error) {
    next(error);
  }
}
