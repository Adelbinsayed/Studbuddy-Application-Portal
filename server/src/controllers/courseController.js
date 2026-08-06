import { Course } from '../models/Course.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * Create a new Course (Admin only)
 * POST /api/admin/courses
 */
export async function createCourse(req, res, next) {
  try {
    const course = await Course.create(req.body);
    return successResponse(res, course, 'Course added successfully', 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Update a Course (Admin only)
 * PUT /api/admin/courses/:id
 */
export async function updateCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!course) throw new ApiError(404, 'Course not found');
    return successResponse(res, course, 'Course updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a Course (Admin only)
 * DELETE /api/admin/courses/:id
 */
export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) throw new ApiError(404, 'Course not found');
    return successResponse(res, null, 'Course deleted successfully');
  } catch (error) {
    next(error);
  }
}
