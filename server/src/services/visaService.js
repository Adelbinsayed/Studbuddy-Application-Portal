/**
 * Rules-Based Visa Prediction Engine Service
 * Predicts visa approval probability band (Low/Medium/High) and identifies risk factors.
 * Pure function — 0 side effects.
 *
 * @param {Object} student - Student profile
 * @param {string} destinationCountry - Target country (Malaysia, UK, USA, Australia, Canada, Europe)
 * @returns {{ band: 'High'|'Medium'|'Low', riskFactors: string[], disclaimer: string }}
 */
export function predictVisa(student = {}, destinationCountry = 'Malaysia') {
  const riskFactors = [];
  let riskScore = 0; // Higher = more risk

  // Risk 1: Financial proof strength
  const proofOfFunds = student.financials?.proofOfFundsAmount || 0;
  const destLower = (destinationCountry || '').toLowerCase();

  let requiredFunds = 1500000; // default 15 Lac BDT
  if (['uk', 'usa', 'australia', 'canada'].includes(destLower)) {
    requiredFunds = 2500000; // 25 Lac BDT for tier-1 countries
  } else if (destLower === 'malaysia') {
    requiredFunds = 800000; // 8 Lac BDT
  }

  if (proofOfFunds === 0) {
    riskScore += 3;
    riskFactors.push('Bank statement & proof of funds not uploaded yet.');
  } else if (proofOfFunds < requiredFunds) {
    riskScore += 2;
    riskFactors.push(`Proof of funds (৳${Math.round(proofOfFunds / 100000)} Lac) is below recommended threshold (৳${Math.round(requiredFunds / 100000)} Lac) for ${destinationCountry}.`);
  }

  // Risk 2: English proficiency score
  const ieltsScore = student.englishTest?.score || 0;
  const minRequiredIelts = ['uk', 'usa', 'australia'].includes(destLower) ? 6.5 : 5.5;

  if (ieltsScore === 0) {
    riskScore += 2;
    riskFactors.push('No English proficiency test (IELTS/TOEFL) recorded.');
  } else if (ieltsScore < minRequiredIelts) {
    riskScore += 1;
    riskFactors.push(`IELTS score (${ieltsScore}) is below recommended ${minRequiredIelts} band for ${destinationCountry}.`);
  }

  // Risk 3: Academic history & gap years
  const latestGradYear = student.academicHistory?.[student.academicHistory.length - 1]?.graduationYear;
  const currentYear = new Date().getFullYear();
  if (latestGradYear && currentYear - latestGradYear > 3) {
    riskScore += 1;
    riskFactors.push(`Academic study gap of ${currentYear - latestGradYear} years detected. Justification letter will be required.`);
  }

  // Risk 4: Sponsor type
  const sponsor = student.financials?.sponsorType;
  if (!sponsor) {
    riskScore += 1;
    riskFactors.push('Sponsor relationship not specified.');
  }

  // Calculate Probability Band
  let band = 'High';
  if (riskScore >= 4) {
    band = 'Low';
  } else if (riskScore >= 2) {
    band = 'Medium';
  }

  return {
    band,
    riskFactors,
    disclaimer:
      'Estimates are based on historical visa approval patterns for Bangladeshi applicants and do not guarantee visa issuance. Final approval rests solely with the destination embassy.',
  };
}
