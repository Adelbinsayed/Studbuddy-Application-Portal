import { CountryGuideline } from '../models/CountryGuideline.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * Get Visa Guideline by Country (Public)
 * GET /api/guidelines/:country
 */
export async function getGuidelineByCountry(req, res, next) {
  try {
    const { country } = req.params;
    const guideline = await CountryGuideline.findOne({
      country: new RegExp(`^${country}$`, 'i'),
    }).lean();

    if (!guideline) {
      // Fallback default guideline
      return successResponse(
        res,
        {
          country,
          visaProcessSummary: `Standard student visa guidance for ${country}. Submit academic transcripts, passport, and proof of funds.`,
          documentChecklist: [
            'Valid Passport (Min 6 months validity)',
            'Academic Certificates & Transcripts (Attested)',
            'IELTS / English Proficiency Certificate',
            'Bank Statement & Proof of Funds',
            'Sponsor Affidavit of Support',
          ],
          estimatedProcessingTime: '4–8 Weeks',
          livingCostSummary: 'Varies by city and accommodation type.',
        },
        'Default guideline fetched'
      );
    }

    return successResponse(res, guideline, 'Country guideline fetched successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Upsert Country Guideline (Admin only)
 * POST /api/admin/guidelines
 */
export async function upsertGuideline(req, res, next) {
  try {
    const { country } = req.body;
    if (!country) throw new ApiError(400, 'Country name is required');

    const guideline = await CountryGuideline.findOneAndUpdate(
      { country: new RegExp(`^${country}$`, 'i') },
      req.body,
      { new: true, upsert: true, runValidators: true }
    );

    return successResponse(res, guideline, 'Guideline saved successfully');
  } catch (error) {
    next(error);
  }
}
