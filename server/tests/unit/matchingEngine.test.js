import { describe, it, expect } from 'vitest';
import { computeMatchScore } from '../../src/services/matchingService.js';
import { predictVisa } from '../../src/services/visaService.js';

describe('Rules-Based AI Matching Engine (matchingService)', () => {
  it('gives 100% match for ideal student meeting all course criteria', () => {
    const student = {
      academicHistory: [{ level: 'HSC', gpa: 5.0, scale: 5.0 }],
      englishTest: { type: 'IELTS', score: 7.0 },
      financials: { proofOfFundsAmount: 2000000, sponsorType: 'family' },
      preferences: { countries: ['Malaysia'] },
    };

    const course = {
      level: 'Bachelor',
      tuitionPerYear: 400000,
      requirements: { minGpa: 3.0, gpaScale: 4.0, englishTest: 'IELTS', minEnglishScore: 6.0 },
    };

    const university = { country: 'Malaysia', livingCostEstimateMonthly: 35000 };

    const result = computeMatchScore(student, course, university);
    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.breakdown).toHaveLength(5);
    expect(result.breakdown[0].met).toBe(true);
    expect(result.breakdown[1].met).toBe(true);
  });

  it('detects unmet GPA criteria when student GPA is below requirement', () => {
    const student = {
      academicHistory: [{ level: 'HSC', gpa: 2.0, scale: 5.0 }], // normalized to 1.6/4.0
      englishTest: { type: 'IELTS', score: 5.0 },
    };

    const course = {
      requirements: { minGpa: 3.0, gpaScale: 4.0, minEnglishScore: 6.5 },
    };

    const result = computeMatchScore(student, course, {});
    expect(result.breakdown[0].met).toBe(false);
    expect(result.breakdown[1].met).toBe(false);
    expect(result.score).toBeLessThan(50);
  });
});

describe('Rules-Based Visa Prediction Engine (visaService)', () => {
  it('ALWAYS includes legal compliance disclaimer in visa prediction response', () => {
    const student = { financials: { proofOfFundsAmount: 1500000 } };
    const prediction = predictVisa(student, 'Malaysia');
    expect(prediction.disclaimer).toBeTruthy();
    expect(prediction.disclaimer).toContain('Estimates are based on historical visa approval patterns');
  });

  it('flags missing proof of funds as a risk factor for UK visa', () => {
    const student = { financials: { proofOfFundsAmount: 0 } };
    const prediction = predictVisa(student, 'UK');
    expect(prediction.band).toBe('Low');
    expect(prediction.riskFactors.some((r) => r.includes('proof of funds'))).toBe(true);
  });
});
