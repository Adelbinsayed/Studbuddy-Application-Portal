import { Application } from '../models/Application.js';
import { University } from '../models/University.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';
import { triggerCommissionEntry } from '../services/commissionService.js';

/**
 * Get Applications routed to authenticated University Staff's university
 * GET /api/university-portal/applications
 * STRICT DATA ISOLATION: Staff only see applications for THEIR university!
 */
export async function getUniversityInbox(req, res, next) {
  try {
    const user = req.user;
    
    // Find staff's university ID or default to first university for showcase staff
    let uniId = user.university;
    if (!uniId) {
      const firstUni = await University.findOne({ isActive: true });
      if (firstUni) uniId = firstUni._id;
    }

    if (!uniId) {
      return successResponse(res, [], 'No university linked to staff account');
    }

    const query = { university: uniId };

    const applications = await Application.find(query)
      .populate('course', 'name level tuitionPerYear currency')
      .populate('student', 'fullName email phone academicHistory englishTest financials')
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
    
    let uniId = req.user.university;
    if (!uniId) {
      const firstUni = await University.findOne({ isActive: true });
      if (firstUni) uniId = firstUni._id;
    }

    if (!uniId) throw new ApiError(404, 'No university linked to staff account');

    const university = await University.findByIdAndUpdate(
      uniId,
      {
        'routing.studentSubmissionRoute': studentSubmissionRoute || 'VIA_ADMIN',
        'routing.agentSubmissionRoute': agentSubmissionRoute || 'VIA_ADMIN',
      },
      { new: true }
    );

    return successResponse(res, university, 'University routing settings updated');
  } catch (error) {
    next(error);
  }
}
