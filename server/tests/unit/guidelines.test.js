import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getGuidelineByCountry, upsertGuideline } from '../../src/controllers/guidelineController.js';
import { CountryGuideline } from '../../src/models/CountryGuideline.js';

vi.mock('../../src/models/CountryGuideline.js', () => ({
  CountryGuideline: {
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
  },
}));

/**
 * Helper to create mock Express response object for controller unit tests.
 */
function createMockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe('Guideline Controller (getGuidelineByCountry & upsertGuideline)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns database guideline when present', async () => {
    const dbDoc = { country: 'Malaysia', estimatedProcessingTime: '2 Weeks' };
    CountryGuideline.findOne.mockReturnValue({ lean: vi.fn().mockResolvedValue(dbDoc) });

    const req = { params: { country: 'Malaysia' } };
    const res = createMockRes();
    const next = vi.fn();

    await getGuidelineByCountry(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: dbDoc,
      })
    );
  });

  it('falls back to preset guideline for known country with spacing/casing differences', async () => {
    CountryGuideline.findOne.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const req = { params: { country: 'South Korea' } };
    const res = createMockRes();
    const next = vi.fn();

    await getGuidelineByCountry(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          country: 'SouthKorea',
          documentChecklist: expect.any(Array),
        }),
      })
    );
  });

  it('returns generic fallback guideline for an unknown country', async () => {
    CountryGuideline.findOne.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const req = { params: { country: 'Germany' } };
    const res = createMockRes();
    const next = vi.fn();

    await getGuidelineByCountry(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          country: 'Germany',
          estimatedProcessingTime: '4–8 Weeks',
        }),
      })
    );
  });

  it('passes ApiError(400) to next when country is missing in upsertGuideline', async () => {
    const req = { body: {} };
    const res = createMockRes();
    const next = vi.fn();

    await upsertGuideline(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: 'Country name is required',
      })
    );
  });
});
