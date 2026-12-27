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
 * Get Mailbox (All Email Threads Accessible to the Logged-In User)
 * GET /api/threads/mailbox
 */
export async function getMailbox(req, res, next) {
  try {
    const user = req.user;
    const appQuery = {};
    if (user.role === 'student') {
      appQuery.student = user._id;
    } else if (user.role === 'agent') {
      appQuery.submittedByAgent = user._id;
    } else if (user.role === 'university') {
      if (!user.university) return successResponse(res, { threads: [], applications: [] }, 'Mailbox fetched');
      appQuery.university = user.university;
    }

    const apps = await Application.find(appQuery)
      .populate('university', 'name country city')
      .populate('course', 'name level')
      .populate('student', 'studentId fullName email')
      .populate('submittedByAgent', 'agencyName email')
      .sort({ updatedAt: -1 })
      .lean();

    const visibleApps =
      user.role === 'university'
        ? apps.filter((a) => !(a.routePath === 'VIA_ADMIN' && a.status === 'SUBMITTED'))
        : apps;

    const appIds = visibleApps.map((a) => String(a._id));
    const allThreads = await MessageThread.find()
      .populate('messages.sender', 'fullName agencyName email role')
      .sort({ updatedAt: -1 })
      .lean();

    const appMap = new Map(visibleApps.map((a) => [String(a._id), a]));
    const threads = allThreads
      .filter((t) => appIds.includes(String(t.application)) && (t.messages?.length || 0) > 0)
      .map((t) => ({
        ...t,
        applicationData: appMap.get(String(t.application)) || null,
        isUnread: !(t.readBy || []).some((id) => String(id) === String(user._id)),
      }));

    return successResponse(res, { threads, applications: visibleApps }, 'Mailbox fetched successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Mark an email thread as read by the current user
 * POST /api/threads/:applicationId/read
 */
export async function markThreadRead(req, res, next) {
  try {
    const { applicationId } = req.params;
    const user = req.user;
    const application = await Application.findById(applicationId);
    if (!application) throw new ApiError(404, 'Application not found');
    if (!canAccessThread(application, user)) {
      throw new ApiError(403, 'Access denied');
    }

    const thread = await MessageThread.findOne({ application: applicationId });
    if (thread) {
      const readBy = (thread.readBy || []).map(String);
      if (!readBy.includes(String(user._id))) {
        thread.readBy = [...(thread.readBy || []), user._id];
        await thread.save();
      }
    }
    return successResponse(res, { ok: true }, 'Marked as read');
  } catch (error) {
    next(error);
  }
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
    const { text, subject, fileUrl } = req.body;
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
        subject: subject || '',
        readBy: [user._id],
        messages: [],
      });
    }

    if (subject && !thread.subject) {
      thread.subject = subject;
    }
    thread.readBy = [user._id];
    thread.messages.push({
      sender: user._id,
      subject: subject || thread.subject || '',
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
