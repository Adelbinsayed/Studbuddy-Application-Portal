import { MessageThread } from '../models/MessageThread.js';
import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * Verifies whether the authenticated user is allowed to view/post in an application's thread.
 */
function canAccessThread(application, user) {
  if (user.role === 'admin') return true;
  if (user.role === 'student' && String(application.student) === String(user._id)) return true;
  if (user.role === 'agent' && String(application.submittedByAgent) === String(user._id)) return true;
  if (
    user.role === 'university' &&
    user.university &&
    String(application.university) === String(user.university) &&
    !(application.routePath === 'VIA_ADMIN' && application.status === 'SUBMITTED')
  ) {
    return true;
  }
  return false;
}

/**
 * Get or initialize Message Thread for an Application
 * GET /api/threads/:applicationId
 * ACCESS CONTROL: Must be participant (student, agent, linked university) or Admin!
 */
export async function getThread(req, res, next) {
  try {
    const { applicationId } = req.params;
    const user = req.user;

    const application = await Application.findById(applicationId);
    if (!application) throw new ApiError(404, 'Application not found');

    if (!canAccessThread(application, user)) {
      throw new ApiError(403, 'Access denied: You are not a participant in this application thread.');
    }

    let thread = await MessageThread.findOne({ application: applicationId })
      .populate('messages.sender', 'fullName email role')
      .lean();

    // If thread does not exist yet, auto-create it with participants
    if (!thread) {
      const participants = [application.student];
      if (application.submittedByAgent) participants.push(application.submittedByAgent);

      const newThread = await MessageThread.create({
        application: applicationId,
        participants,
        messages: [],
      });

      thread = await MessageThread.findById(newThread._id)
        .populate('messages.sender', 'fullName email role')
        .lean();
    }

    return successResponse(res, thread, 'Message thread fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Send a chat message in an Application Thread
 * POST /api/threads/:applicationId/messages
 */
export async function sendMessage(req, res, next) {
  try {
    const { applicationId } = req.params;
    const { text, fileUrl } = req.body;
    const user = req.user;

    if (!text) throw new ApiError(400, 'Message text is required');

    const application = await Application.findById(applicationId);
    if (!application) throw new ApiError(404, 'Application not found');

    if (!canAccessThread(application, user)) {
      throw new ApiError(403, 'Access denied: You cannot post messages to this thread.');
    }

    let thread = await MessageThread.findOne({ application: applicationId });

    if (!thread) {
      const participants = [application.student];
      if (application.submittedByAgent) participants.push(application.submittedByAgent);

      thread = await MessageThread.create({
        application: applicationId,
        participants,
        messages: [],
      });
    }

    thread.messages.push({
      sender: user._id,
      text,
      fileUrl: fileUrl || '',
      sentAt: new Date(),
    });

    await thread.save();

    const updatedThread = await MessageThread.findById(thread._id)
      .populate('messages.sender', 'fullName email role')
      .lean();

    return successResponse(res, updatedThread, 'Message sent successfully');
  } catch (error) {
    next(error);
  }
}
