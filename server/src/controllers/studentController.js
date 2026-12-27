import { Student } from '../models/User.js';
import { Course } from '../models/Course.js';
import { University } from '../models/University.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';
import { computeMatchScore } from '../services/matchingService.js';
import { predictVisa } from '../services/visaService.js';

/**
 * Get authenticated student profile (with safe fallback if empty)
 * GET /api/students/me
 */
export async function getProfile(req, res, next) {
  try {
    const student = await Student.findById(req.user._id).lean();
    if (!student) {
      return successResponse(res, {
        _id: req.user._id,
        fullName: req.user.fullName || 'Student',
        email: req.user.email,
        academicHistory: [],
        englishTest: { type: 'IELTS', score: 0 },
        financials: { proofOfFundsAmount: 0 },
        preferences: { countries: ['Malaysia'] },
      }, 'Student profile fallback');
    }
    return successResponse(res, student, 'Student profile fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Update authenticated student profile
 * PUT /api/students/me/profile
 */
export async function updateProfile(req, res, next) {
  try {
    const {
      fullName,
      phone,
      dob,
      gender,
      maritalStatus,
      presentAddress,
      nationality,
      passportNumber,
      academicHistory,
      workExperience,
      englishTest,
      financials,
      preferences,
    } = req.body;

    const updateFields = {};
    if (fullName !== undefined) updateFields.fullName = fullName;
    if (phone !== undefined) updateFields.phone = phone;
    if (dob !== undefined) updateFields.dob = dob;
    if (gender !== undefined) updateFields.gender = gender;
    if (maritalStatus !== undefined) updateFields.maritalStatus = maritalStatus;
    if (presentAddress !== undefined) updateFields.presentAddress = presentAddress;
    if (nationality !== undefined) updateFields.nationality = nationality;
    if (passportNumber !== undefined) updateFields.passportNumber = passportNumber;
    if (academicHistory !== undefined) updateFields.academicHistory = academicHistory;
    if (workExperience !== undefined) updateFields.workExperience = workExperience;
    if (englishTest !== undefined) updateFields.englishTest = englishTest;
    if (financials !== undefined) updateFields.financials = financials;
    if (preferences !== undefined) updateFields.preferences = preferences;

    const student = await Student.findByIdAndUpdate(req.user._id, updateFields, {
      new: true,
      runValidators: true,
      upsert: true,
    }).lean();

    return successResponse(res, student, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Compute AI Match Score for a specific Course
 * POST /api/students/me/match/:courseId
 */
export async function getMatchScore(req, res, next) {
  try {
    const { courseId } = req.params;
    let student = await Student.findById(req.user._id).lean();
    if (!student) {
      student = { academicHistory: [], englishTest: { score: 6.5 } };
    }

    const course = await Course.findById(courseId).lean();
    if (!course) throw new ApiError(404, 'Course not found');

    const university = (await University.findById(course.university).lean()) || {};

    const matchResult = computeMatchScore(student, course, university);
    return successResponse(res, matchResult, 'Match score calculated');
  } catch (error) {
    next(error);
  }
}

/**
 * Predict Visa Approval Probability Band for Destination Country
 * POST /api/students/me/visa-prediction/:country
 */
export async function getVisaPrediction(req, res, next) {
  try {
    const { country } = req.params;
    let student = await Student.findById(req.user._id).lean();
    if (!student) {
      student = { financials: { proofOfFundsAmount: 1500000 } };
    }

    const prediction = predictVisa(student, country);
    return successResponse(res, prediction, 'Visa prediction generated');
  } catch (error) {
    next(error);
  }
}
