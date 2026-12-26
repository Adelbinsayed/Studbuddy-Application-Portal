import { University } from '../models/University.js';
import { Course } from '../models/Course.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse, paginatedResponse } from '../utils/apiResponse.js';

/**
 * Get Public University List with Search & Filtering
 * GET /api/universities?country=&level=&subject=&minTuition=&maxTuition=&intake=&page=&limit=
 */
export async function getUniversities(req, res, next) {
  try {
    const { country, level, subject, minTuition, maxTuition, intake, search, page = 1, limit = 9 } = req.query;

    const query = { isActive: true };

    if (country) {
      query.country = new RegExp(`^${country}$`, 'i');
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
        { country: new RegExp(search, 'i') },
      ];
    }

    // Filter by course attributes (level, subject, tuition, intake)
    if (level || subject || minTuition || maxTuition || intake) {
      const courseQuery = {};
      if (level) courseQuery.level = level;
      if (subject) {
        const keywords = subject
          .split(/[\s,&/]+/)
          .map((w) => w.trim())
          .filter((w) => w.length >= 2 && !['and', 'of', 'in', 'the'].includes(w.toLowerCase()));
        if (keywords.length > 0) {
          courseQuery.name = new RegExp(keywords.join('|'), 'i');
        }
      }
      if (intake) courseQuery.intakes = new RegExp(intake, 'i');
      if (minTuition || maxTuition) {
        courseQuery.tuitionPerYear = {};
        if (minTuition) courseQuery.tuitionPerYear.$gte = Number(minTuition);
        if (maxTuition) courseQuery.tuitionPerYear.$lte = Number(maxTuition);
      }

      const matchingUniversityIds = await Course.distinct('university', courseQuery);
      query._id = { $in: matchingUniversityIds };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await University.countDocuments(query);
    const universities = await University.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    // Fetch matching courses count for each university
    const universitiesWithCourses = await Promise.all(
      universities.map(async (uni) => {
        const courseSearchQuery = { university: uni._id };
        if (level) courseSearchQuery.level = level;
        if (subject) {
          const keywords = subject
            .split(/[\s,&/]+/)
            .map((w) => w.trim())
            .filter((w) => w.length >= 2 && !['and', 'of', 'in', 'the'].includes(w.toLowerCase()));
          if (keywords.length > 0) {
            courseSearchQuery.name = new RegExp(keywords.join('|'), 'i');
          }
        }
        const courses = await Course.find(courseSearchQuery).lean();
        return { ...uni, courses };
      })
    );

    return paginatedResponse(res, universitiesWithCourses, total, page, limit);
  } catch (error) {
    next(error);
  }
}

/**
 * Get University Profile by ID (Public)
 * GET /api/universities/:id
 */
export async function getUniversityById(req, res, next) {
  try {
    const university = await University.findById(req.params.id).lean();
    if (!university || !university.isActive) {
      throw new ApiError(404, 'University not found or inactive');
    }

    const courses = await Course.find({ university: university._id }).lean();

    return successResponse(res, { ...university, courses }, 'University profile fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new University (Admin only)
 * POST /api/admin/universities
 */
export async function createUniversity(req, res, next) {
  try {
    const university = await University.create(req.body);
    return successResponse(res, university, 'University created successfully', 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing University (Admin only)
 * PUT /api/admin/universities/:id
 */
export async function updateUniversity(req, res, next) {
  try {
    const university = await University.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!university) throw new ApiError(404, 'University not found');
    return successResponse(res, university, 'University updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Delete / Deactivate a University (Admin only)
 * DELETE /api/admin/universities/:id
 */
export async function deleteUniversity(req, res, next) {
  try {
    const university = await University.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!university) throw new ApiError(404, 'University not found');
    return successResponse(res, null, 'University deactivated successfully');
  } catch (error) {
    next(error);
  }
}
