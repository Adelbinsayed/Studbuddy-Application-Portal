import { Student, User, generateStudentId } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Commission } from '../models/Commission.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * Register a Student Lead under Agency with Full CRM Form Data
 * POST /api/agents/students
 */
export async function createStudentLead(req, res, next) {
  try {
    const {
      name,
      email,
      dob,
      gender,
      mstatus,
      mobile,
      passport_no,
      address,
      // Educational qualification
      edu_level,
      edu_board,
      edu_cgpa,
      edu_group,
      edu_year,
      // Work Experience
      company,
      designation,
      experience,
      // Language Test & Destination
      test1_type,
      test1_score,
      country1,
      city,
      preferred_institute,
      // Target Study Preferences
      institute_type,
      study_level,
      session_month,
      session_year,
      preferred_subjects,
      // CRM Metadata
      study_abroad_counselor,
      referral_partner,
      source,
      follwup_status,
      priority,
      next_followup_date,
      next_followup_time,
      followup_description,
      followup_notes_history,
    } = req.body;

    const studentEmail = email || `${(name || 'lead').toLowerCase().replace(/\s+/g, '')}${Date.now().toString().slice(-4)}@studybuddy.com`;

    const existing = await User.findOne({ email: studentEmail.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'Email already in use');
    }

    const passwordHash = await User.hashPassword('StudentLead123!');
    const student = await Student.create({
      studentId: generateStudentId(),
      email: studentEmail.toLowerCase(),
      passwordHash,
      fullName: name || 'Student Lead',
      phone: mobile,
      dob,
      gender: gender || 'Male',
      maritalStatus: mstatus || 'Unmarried',
      passportNumber: passport_no,
      presentAddress: address,
      academicHistory: edu_level ? [
        {
          level: edu_level,
          board: edu_board,
          institution: edu_board,
          gpa: Number(edu_cgpa) || 0,
          scale: ['Bachelor', 'Masters', 'Master', 'PhD'].includes(edu_level) ? 4.0 : 5.0,
          group: edu_group,
          graduationYear: Number(edu_year) || 2024,
        },
      ] : [],
      workExperience: {
        company,
        designation,
        experienceYears: Number(experience) || 0,
      },
      englishTest: {
        type: test1_type || 'IELTS',
        score: Number(test1_score) || 6.5,
        scoreBand: String(test1_score || ''),
      },
      preferences: {
        countries: country1 ? [country1] : ['Malaysia'],
        targetCity: city,
        preferredInstitute: preferred_institute,
        instituteType: institute_type || 'University',
        studyLevel: study_level || 'Bachelors',
        sessionMonth: session_month || 'September',
        sessionYear: session_year || '2026',
        preferredSubjects: Array.isArray(preferred_subjects) ? preferred_subjects : [],
        intake: `${session_month || 'September'} ${session_year || '2026'}`,
      },
      crmMetadata: {
        assignedCounselor: study_abroad_counselor || 'Md Nayeem Uddin',
        referralPartner: referral_partner,
        source: source || 'Personal Reference',
        followUpStatus: follwup_status || 'New Lead',
        priority: priority || 'Normal',
        nextFollowUpDate: next_followup_date || new Date().toISOString().split('T')[0],
        nextFollowUpTime: next_followup_time || '11:00 AM',
        counselorNotes: followup_description,
        followUpHistory: Array.isArray(followup_notes_history) ? followup_notes_history : [],
      },
      createdByAgent: req.user._id,
      status: 'active',
    });

    const studentObj = student.toObject();
    delete studentObj.passwordHash;

    return successResponse(res, studentObj, 'Student lead created successfully', 201);
  } catch (error) {
    next(error);
  }
}

/**
 * Get Agent's Student Leads
 * GET /api/agents/students
 */
export async function getStudentLeads(req, res, next) {
  try {
    const leads = await Student.find({ createdByAgent: req.user._id })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(res, leads, 'Student leads fetched successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Update an Agent's Student Lead
 * PATCH /api/agents/students/:id
 */
export async function updateStudentLead(req, res, next) {
  try {
    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, createdByAgent: req.user._id };

    const student = await Student.findOne(query);
    if (!student) {
      throw new ApiError(404, 'Student lead not found');
    }

    const {
      fullName,
      phone,
      dob,
      gender,
      maritalStatus,
      passportNumber,
      presentAddress,
      academicHistory,
      englishTest,
      preferences,
      crmMetadata,
    } = req.body;

    if (fullName !== undefined) student.fullName = fullName;
    if (phone !== undefined) student.phone = phone;
    if (dob !== undefined) student.dob = dob;
    if (gender !== undefined) student.gender = gender;
    if (maritalStatus !== undefined) student.maritalStatus = maritalStatus;
    if (passportNumber !== undefined) student.passportNumber = passportNumber;
    if (presentAddress !== undefined) student.presentAddress = presentAddress;
    if (Array.isArray(academicHistory)) student.academicHistory = academicHistory;
    if (englishTest && typeof englishTest === 'object') {
      student.englishTest = { ...(student.englishTest || {}), ...englishTest };
    }
    if (preferences && typeof preferences === 'object') {
      student.preferences = { ...(student.preferences || {}), ...preferences };
    }
    if (crmMetadata && typeof crmMetadata === 'object') {
      student.crmMetadata = { ...(student.crmMetadata || {}), ...crmMetadata };
    }

    await student.save();
    const studentObj = student.toObject ? student.toObject() : { ...student };
    delete studentObj.passwordHash;

    return successResponse(res, studentObj, 'Student lead updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get Agent's Submitted Applications
 * GET /api/agents/applications
 */
export async function getAgentApplications(req, res, next) {
  try {
    const applications = await Application.find({ submittedByAgent: req.user._id })
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear')
      .populate('student', 'studentId fullName email phone passportNumber presentAddress academicHistory englishTest preferences')
      .sort({ updatedAt: -1 })
      .lean();

    return successResponse(res, applications, 'Agent applications fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Update an Agent's Submitted Application (Intake / SOP / Note)
 * PATCH /api/agents/applications/:id
 */
export async function updateAgentApplication(req, res, next) {
  try {
    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, submittedByAgent: req.user._id };

    const app = await Application.findOne(query);
    if (!app) {
      throw new ApiError(404, 'Application not found');
    }

    const { intake, sopText, note } = req.body;
    if (intake !== undefined) app.intake = intake;
    if (sopText !== undefined) app.sopText = sopText;
    if (note) {
      app.statusHistory = [
        ...(app.statusHistory || []),
        {
          status: app.status,
          changedBy: req.user._id,
          note,
          at: new Date(),
        },
      ];
    }

    await app.save();

    const populated = await Application.findById(app._id)
      .populate('university', 'name country city logoUrl')
      .populate('course', 'name level tuitionPerYear')
      .populate('student', 'studentId fullName email phone passportNumber presentAddress academicHistory englishTest preferences')
      .lean();

    return successResponse(res, populated, 'Application updated successfully');
  } catch (error) {
    next(error);
  }
}

/**
 * Get Agent Commission Ledger
 * GET /api/agents/commissions
 */
export async function getAgentCommissions(req, res, next) {
  try {
    const commissions = await Commission.find({ agent: req.user._id })
      .populate('university', 'name country')
      .populate('student', 'fullName email')
      .populate('application', 'status intake')
      .sort({ createdAt: -1 })
      .lean();

    const totalEarned = commissions.reduce((sum, c) => (c.status === 'PAID' ? sum + c.amountBDT : sum), 0);
    const totalPending = commissions.reduce((sum, c) => (c.status === 'PENDING' || c.status === 'APPROVED' ? sum + c.amountBDT : sum), 0);

    return successResponse(
      res,
      {
        commissions,
        summary: {
          totalEarnedBDT: totalEarned,
          totalPendingBDT: totalPending,
          totalEntries: commissions.length,
        },
      },
      'Commission ledger fetched'
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Claim Commission Payout
 * POST /api/agents/commissions/:id/claim
 */
export async function claimCommission(req, res, next) {
  try {
    const commission = await Commission.findOne({
      _id: req.params.id,
      agent: req.user._id,
    });

    if (!commission) throw new ApiError(404, 'Commission record not found');
    if (commission.status !== 'APPROVED') {
      throw new ApiError(422, 'Commission must be APPROVED by Admin before claiming payout.');
    }

    commission.claimStatus = 'CLAIMED';
    await commission.save();

    return successResponse(res, commission, 'Payout claim submitted successfully');
  } catch (error) {
    next(error);
  }
}
