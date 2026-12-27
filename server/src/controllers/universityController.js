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
    const {
      country,
      level,
      subject,
      minTuition,
      maxTuition,
      maxIelts,
      intake,
      search,
      noAppFee,
      hasScholarship,
      postStudyWork,
      sort,
      page = 1,
      limit = 9,
    } = req.query;

    const query = { isActive: true };

    if (country) {
      query.country = new RegExp(`^${country}$`, 'i');
    }
    if (noAppFee === 'true') query.applicationFeeBDT = 0;
    if (postStudyWork === 'true') query.postStudyWorkAvailable = true;
    if (hasScholarship === 'true') query['scholarships.0'] = { $exists: true };

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
        { country: new RegExp(search, 'i') },
      ];
    }

    // Filter by course attributes (level, subject, tuition, intake, maxIelts)
    if (level || subject || minTuition || maxTuition || intake || maxIelts) {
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
      if (maxIelts) courseQuery['requirements.minEnglishScore'] = { $lte: Number(maxIelts) };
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
    const sortObj = sort === 'fee_asc' ? { applicationFeeBDT: 1 } : { createdAt: -1 };
    const universities = await University.find(query)
      .sort(sortObj)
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
 * Parse natural-language Smart Search query into structured university filters
 * POST /api/universities/smart-filter
 */
export async function smartFilterUniversities(req, res, next) {
  try {
    const raw = String(req.body?.query || '').toLowerCase();
    const filters = {};

    const countries = ['Australia', 'Malaysia', 'China', 'South Korea', 'Hungary', 'Lithuania', 'Finland'];
    const matchedCountry = countries.find((c) => raw.includes(c.toLowerCase()));
    if (matchedCountry) filters.country = matchedCountry;

    if (/\b(master|masters|msc|mba|postgrad)\b/i.test(raw)) filters.level = 'Master';
    else if (/\b(bachelor|bachelors|bsc|bba|undergrad)\b/i.test(raw)) filters.level = 'Bachelor';

    if (/\b(cs|computer|software|ai|data|cyber)\b/i.test(raw)) filters.subject = 'Computer Science & IT';
    else if (/\b(business|mba|management|finance|accounting)\b/i.test(raw)) filters.subject = 'Business & Administration';
    else if (/\b(engineering|mechanical|civil|electrical)\b/i.test(raw)) filters.subject = 'Mechanical Engineering';
    else if (/\b(medicine|medical|mbbs|health)\b/i.test(raw)) filters.subject = 'Medicine & Public Health';

    if (/\b(no app|free app|no fee|0 fee)\b/i.test(raw)) filters.noAppFee = 'true';
    if (/\b(scholarship|scholarships|funding)\b/i.test(raw)) filters.hasScholarship = 'true';
    if (/\b(low ielts|ielts 5\.5|ielts 6)\b/i.test(raw)) filters.maxIelts = '6.0';
    if (/\b(pgwp|work permit|post study)\b/i.test(raw)) filters.postStudyWork = 'true';

    const lacMatch = raw.match(/under\s+(\d+)\s*(lac|lakh|l)\b/i);
    if (lacMatch) {
      filters.maxTuition = String(Number(lacMatch[1]) * 100000);
    }

    return successResponse(res, filters, 'Smart filters parsed');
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
