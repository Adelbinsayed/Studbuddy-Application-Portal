import { Application } from '../models/Application.js';

function generateApplicationId() {
  const yr = String(new Date().getFullYear()).slice(-2);
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SB-APP-${yr}-${rand}`;
}
import { Student, User } from '../models/User.js';
import { University } from '../models/University.js';
import { Course } from '../models/Course.js';
import { MessageThread } from '../models/MessageThread.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';
import { decideRoute, isValidStatusTransition } from '../services/routingService.js';
import { computeMatchScore } from '../services/matchingService.js';
import { sendEmail } from '../config/email.js';

/**
 * Submit a new University Application
 * POST /api/applications
 */
export async function createApplication(req, res, next) {
  try {
    const { courseId, intake, targetStudentId } = req.body;
    const submitter = req.user;

    if (!courseId || !intake) {
      throw new ApiError(400, 'Course ID and Intake season are required');
    }

    // Determine target student ID (Student self-submitting vs Agent submitting for student lead)
    let studentId = submitter._id;
    if (submitter.role === 'agent') {
      if (!targetStudentId) throw new ApiError(400, 'Target student ID is required for agent submissions');
      studentId = targetStudentId;
    }

    const student = await Student.findById(studentId);
    if (!student) throw new ApiError(404, 'Student profile not found');

    // Verify agent owns this student lead
    if (submitter.role === 'agent' && String(student.createdByAgent) !== String(submitter._id)) {
      throw new ApiError(403, 'Unauthorized: Student lead does not belong to your agency');
    }

    // Validation: Profile must have basic academic history or English test
    if (!student.academicHistory || student.academicHistory.length === 0) {
      throw new ApiError(422, 'Student profile is missing academic history. Please complete profile before applying.');
    }

    const course = await Course.findById(courseId);
    if (!course) throw new ApiError(404, 'Course not found');

    const university = await University.findById(course.university);
    if (!university) throw new ApiError(404, 'University not found');

    // Compute routePath using core Routing Engine
    const routePath = decideRoute({
      submitterRole: submitter.role,
      university,
      student,
    });

    // Compute AI match score snapshot at time of application
    const matchResult = computeMatchScore(student, course, university);

    // Create Application Document
    const application = await Application.create({
      applicationId: generateApplicationId(),
      student: student._id,
      submittedByAgent: submitter.role === 'agent' ? submitter._id : null,
      university: university._id,
      course: course._id,
      intake,
      routePath,
      status: 'SUBMITTED',
      aiMatchScore: matchResult.score,
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: submitter._id,
          note: `Application submitted via ${routePath === 'VIA_ADMIN' ? 'Admin Gateway' : 'Direct Gateway'}`,
          at: new Date(),
        },
      ],
    });

    const populatedApp = await Application.findById(application._id)
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear')
      .populate('student', 'studentId fullName email phone')
      .lean();

    return successResponse(res, populatedApp, 'Application submitted successfully', 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Get Applications for logged in user (Student or Agent)
 * GET /api/applications
 */
export async function getMyApplications(req, res, next) {
  try {
    const user = req.user;
    const query = {};

    if (user.role === 'student') {
      query.student = user._id;
    } else if (user.role === 'agent') {
      query.submittedByAgent = user._id;
    }

    const applications = await Application.find(query)
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear currency')
      .populate('student', 'studentId fullName email')
      .sort({ updatedAt: -1 })
      .lean();

    return successResponse(res, applications, 'Applications fetched successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get Application by ID
 * GET /api/applications/:id
 */
export async function getApplicationById(req, res, next) {
  try {
    const application = await Application.findById(req.params.id)
      .populate('university', 'name country city logoUrl description')
      .populate('course', 'name level tuitionPerYear intakes requirements')
      .populate('student', 'fullName email phone academicHistory englishTest financials')
      .populate('statusHistory.changedBy', 'fullName email role')
      .lean();

    if (!application) throw new ApiError(404, 'Application not found');

    // Data isolation checks per role
    if (req.user.role === 'student' && String(application.student?._id || application.student) !== String(req.user._id)) {
      throw new ApiError(403, 'Unauthorized access to this application');
    }
    if (req.user.role === 'agent' && String(application.submittedByAgent) !== String(req.user._id)) {
      throw new ApiError(403, 'Unauthorized access to this application');
    }
    if (req.user.role === 'university') {
      const uniId = String(application.university?._id || application.university);
      if (uniId !== String(req.user.university) || (application.routePath === 'VIA_ADMIN' && application.status === 'SUBMITTED')) {
        throw new ApiError(403, 'Unauthorized access to this application');
      }
    }

    return successResponse(res, application, 'Application details fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Upload Document to Application
 * POST /api/applications/:id/documents
 */
export async function uploadApplicationDocument(req, res, next) {
  try {
    if (!req.file) throw new ApiError(400, 'No document file uploaded');

    const existingApp = await Application.findById(req.params.id).lean();
    if (!existingApp) throw new ApiError(404, 'Application not found');

    // Ownership check: only the owning student, submitting agent, or admin can upload documents
    if (req.user.role === 'student' && String(existingApp.student) !== String(req.user._id)) {
      throw new ApiError(403, 'Unauthorized to upload documents to this application');
    }
    if (req.user.role === 'agent' && String(existingApp.submittedByAgent) !== String(req.user._id)) {
      throw new ApiError(403, 'Unauthorized to upload documents to this application');
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const docName = req.body.documentName || req.file.originalname;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          documents: {
            name: docName,
            fileUrl,
            uploadedAt: new Date(),
          },
        },
      },
      { new: true }
    ).lean();

    return successResponse(res, application, 'Document uploaded successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Student responds to an issued Offer Letter (ACCEPTED / REJECTED)
 * PATCH /api/applications/:id/respond-offer
 */
export async function respondToOffer(req, res, next) {
  try {
    const { decision, note } = req.body;
    if (!['ACCEPTED', 'REJECTED'].includes(decision)) {
      throw new ApiError(400, 'Decision must be ACCEPTED or REJECTED');
    }

    const app = await Application.findById(req.params.id);
    if (!app) throw new ApiError(404, 'Application not found');

    if (req.user.role === 'student' && String(app.student) !== String(req.user._id)) {
      throw new ApiError(403, 'Unauthorized to respond to this application offer');
    }

    if (!isValidStatusTransition(app.status, decision)) {
      throw new ApiError(422, `Cannot respond to offer when application status is ${app.status}`);
    }

    app.status = decision;
    app.statusHistory.push({
      status: decision,
      changedBy: req.user._id,
      note: note || `Student ${decision.toLowerCase()} the offer letter`,
      at: new Date(),
    });
    await app.save();

    return successResponse(res, app, `Offer ${decision.toLowerCase()} successfully`);
  } catch (error) {
    next(error);
  }
}

/**
 * Admin or Linked University Staff sends an email & in-app message to the applicant
 * POST /api/applications/:id/contact
 */
export async function contactApplicant(req, res, next) {
  try {
    const { subject, message, requestDocs = false } = req.body;
    if (!subject?.trim() || !message?.trim()) {
      throw new ApiError(400, 'Subject and message are required');
    }

    const app = await Application.findById(req.params.id)
      .populate('student', 'studentId fullName email')
      .populate('university', 'name');

    if (!app) throw new ApiError(404, 'Application not found');

    const uniId = String(app.university?._id || app.university);
    if (req.user.role === 'university') {
      if (!req.user.university || uniId !== String(req.user.university)) {
        throw new ApiError(403, 'Unauthorized access to another university application');
      }
      if (app.routePath === 'VIA_ADMIN' && app.status === 'SUBMITTED') {
        throw new ApiError(403, 'Application is pending Super Admin verification before university review');
      }
    }

    // Optionally move status to DOCS_REQUESTED when valid
    if (requestDocs && isValidStatusTransition(app.status, 'DOCS_REQUESTED')) {
      app.status = 'DOCS_REQUESTED';
      app.statusHistory.push({
        status: 'DOCS_REQUESTED',
        changedBy: req.user._id,
        note: `Documents/info requested: ${subject.trim()}`,
        at: new Date(),
      });
      await app.save();
    } else if (requestDocs) {
      app.statusHistory.push({
        status: app.status,
        changedBy: req.user._id,
        note: `Info requested via email: ${subject.trim()}`,
        at: new Date(),
      });
      await app.save();
    }

    // Append to Application MessageThread
    const studentId = app.student?._id || app.student;
    let thread = await MessageThread.findOne({ application: app._id });
    if (!thread) {
      const participants = [studentId];
      if (app.submittedByAgent) participants.push(app.submittedByAgent);
      thread = await MessageThread.create({
        application: app._id,
        participants,
        messages: [],
      });
    }
    thread.messages.push({
      sender: req.user._id,
      text: `[${subject.trim()}] ${message.trim()}`,
      fileUrl: '',
      sentAt: new Date(),
    });
    await thread.save();

    await AuditLog.create({
      actor: req.user._id,
      action: 'CONTACT_APPLICANT',
      targetEntity: 'Application',
      targetId: app._id,
      afterState: { status: app.status, requestDocs: Boolean(requestDocs) },
      note: `Sent inquiry "${subject.trim()}" to ${app.student?.email || 'student'}`,
    });

    sendEmail({
      to: app.student?.email || 'student@example.com',
      subject: `[StudyBuddy • ${app.university?.name || 'Admissions'}] ${subject.trim()}`,
      html: `<p>Hello ${app.student?.fullName || 'Applicant'},</p><p>${message.trim()}</p>`,
    });

    return successResponse(res, { application: app, thread }, 'Message and email sent to applicant');
  } catch (error) {
    next(error);
  }
}
