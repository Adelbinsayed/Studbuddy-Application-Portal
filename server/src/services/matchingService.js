/**
 * Rules-Based AI Matching Engine Service
 * Computes compatibility match score between student profile and course requirements.
 * Pure function — 0 side effects — reusable in API endpoints or offline batch scoring.
 *
 * @param {Object} student - Student profile (academicHistory, englishTest, financials, preferences)
 * @param {Object} course - Course document (level, tuitionPerYear, requirements)
 * @param {Object} [university] - Optional University document for living cost
 * @returns {{ score: number, breakdown: Array<{criterion: string, required: string, yours: string, met: boolean}> }}
 */
export function computeMatchScore(student = {}, course = {}, university = {}) {
  const breakdown = [];
  let totalScore = 0;

  // 1. GPA Match (Weight: 30%)
  const minGpa = course.requirements?.minGpa || 2.5;
  const courseScale = course.requirements?.gpaScale || 4.0;
  
  // Find highest academic GPA from student history
  const latestAcademic = student.academicHistory?.[student.academicHistory.length - 1];
  const studentGpa = latestAcademic?.gpa || 0;
  const studentScale = latestAcademic?.scale || 4.0;

  // Normalize student GPA to course scale (e.g. 5.0 scale to 4.0 scale)
  const normalizedGpa = studentScale > 0 ? (studentGpa / studentScale) * courseScale : 0;
  const gpaMet = normalizedGpa >= minGpa;

  if (gpaMet) {
    totalScore += 30;
  } else if (normalizedGpa > 0) {
    // Partial score if close (within 0.5 GPA)
    const ratio = Math.max(0, normalizedGpa / minGpa);
    totalScore += Math.round(30 * ratio * 0.8);
  }

  breakdown.push({
    criterion: 'Academic GPA',
    required: `${minGpa} / ${courseScale} GPA`,
    yours: studentGpa ? `${studentGpa} / ${studentScale} GPA (${latestAcademic?.level || 'Academic'})` : 'Not provided',
    met: gpaMet,
  });

  // 2. English Score Match (Weight: 30%)
  const minScore = course.requirements?.minEnglishScore || 6.0;
  const reqTest = course.requirements?.englishTest || 'IELTS';
  const studentScore = student.englishTest?.score || 0;
  const studentTest = student.englishTest?.type || 'None';

  const englishMet = studentScore >= minScore;
  if (englishMet) {
    totalScore += 30;
  } else if (studentScore > 0) {
    const ratio = Math.max(0, studentScore / minScore);
    totalScore += Math.round(30 * ratio * 0.7);
  }

  breakdown.push({
    criterion: 'English Proficiency',
    required: `${reqTest} ${minScore}+`,
    yours: studentScore ? `${studentTest} ${studentScore}` : 'Not taken yet',
    met: englishMet,
  });

  // 3. Financial Proof Match (Weight: 20%)
  const tuition = course.tuitionPerYear || 0;
  const livingCost = (university.livingCostEstimateMonthly || 35000) * 12;
  const totalEstimatedCost = tuition + livingCost;
  const proofOfFunds = student.financials?.proofOfFundsAmount || 0;

  const financialMet = proofOfFunds >= totalEstimatedCost * 0.8; // 80% threshold for good match
  if (financialMet) {
    totalScore += 20;
  } else if (proofOfFunds > 0) {
    const ratio = Math.max(0, proofOfFunds / totalEstimatedCost);
    totalScore += Math.round(20 * ratio);
  }

  breakdown.push({
    criterion: 'Financial Proof Capability',
    required: `~৳${Math.round(totalEstimatedCost / 100000)} Lac (Tuition + Living)`,
    yours: proofOfFunds ? `৳${Math.round(proofOfFunds / 100000)} Lac (${student.financials?.sponsorType || 'Sponsor'})` : 'Not stated',
    met: financialMet,
  });

  // 4. Work Experience Match (Weight: 10%)
  const workReq = course.requirements?.workExperienceRequired || false;
  let workMet = true;
  if (workReq) {
    // For MBA/Master courses that require work experience
    workMet = (student.academicHistory?.length || 0) > 1 || latestAcademic?.level === 'Bachelor';
  }
  if (workMet) totalScore += 10;

  breakdown.push({
    criterion: 'Work Experience',
    required: workReq ? 'Required' : 'Not Required',
    yours: workMet ? 'Eligible' : 'Additional info needed',
    met: workMet,
  });

  // 5. Country / Preference Fit (Weight: 10%)
  const preferredCountries = student.preferences?.countries || [];
  const uniCountry = university.country || '';
  const prefMet = preferredCountries.length === 0 || preferredCountries.some(c => c.toLowerCase() === uniCountry.toLowerCase());

  if (prefMet) totalScore += 10;

  breakdown.push({
    criterion: 'Destination Preference',
    required: uniCountry || 'Any',
    yours: preferredCountries.length > 0 ? preferredCountries.join(', ') : 'Open to all',
    met: prefMet,
  });

  // Cap final score between 0 and 100
  const finalScore = Math.min(100, Math.max(0, totalScore));

  return {
    score: finalScore,
    breakdown,
  };
}
