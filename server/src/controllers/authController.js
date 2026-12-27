import jwt from 'jsonwebtoken';
import { User, Student, Agent, generateStudentId } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * Generate Access and Refresh JWT Tokens
 */
function generateTokens(user) {
  const payload = { id: user._id, role: user.role, email: user.email };
  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
  return { accessToken, refreshToken };
}

/**
 * Register a new Student or Agent self-serve account
 * POST /api/auth/register
 */
export async function register(req, res, next) {
  try {
    const { email, password, role, fullName, agencyName, phone } = req.body;

    if (!email || !password || !role) {
      throw new ApiError(400, 'Email, password, and role are required fields');
    }

    if (!['student', 'agent'].includes(role)) {
      throw new ApiError(400, 'Self-registration is only allowed for Student or Agent roles');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new ApiError(409, 'Email already in use');
    }

    const passwordHash = await User.hashPassword(password);
    let newUser;

    if (role === 'student') {
      if (!fullName) throw new ApiError(400, 'Full name is required for student registration');
      newUser = await Student.create({
        studentId: generateStudentId(),
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        phone,
        status: 'active',
      });
    } else if (role === 'agent') {
      if (!agencyName) throw new ApiError(400, 'Agency name is required for agent registration');
      newUser = await Agent.create({
        email: email.toLowerCase(),
        passwordHash,
        agencyName,
        contactPerson: fullName || agencyName,
        phone,
        status: 'pending', // Agent requires admin approval before activation
        kycStatus: 'pending',
      });
    }

    const userObj = newUser.toObject();
    delete userObj.passwordHash;

    // Pending agents must be approved by Super Admin before receiving active session tokens
    if (role === 'agent') {
      return successResponse(
        res,
        { user: userObj, pendingApproval: true },
        'Agent registration submitted. Account is pending admin approval.',
        201
      );
    }

    const tokens = generateTokens(newUser);

    return successResponse(
      res,
      { user: userObj, ...tokens },
      'Registration successful',
      201
    );
  } catch (error) {
    next(error);
  }
}

/**
 * Log in an existing user
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, 'User ID / Email and password are required');
    }

    const inputId = email.trim().toLowerCase();
    const emailMatch = inputId.includes('@') ? inputId : `${inputId}@studybuddy.com`;

    const user = await User.findOne({
      $or: [
        { email: inputId },
        { email: emailMatch },
      ],
    }).select('+passwordHash');

    if (!user) {
      throw new ApiError(401, 'Invalid user ID/email address or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid user ID/email address or password');
    }

    if (user.status === 'suspended') {
      throw new ApiError(403, 'Your account has been suspended. Please contact support.');
    }

    if (user.status === 'pending') {
      throw new ApiError(403, 'Your account is pending Super Admin approval.');
    }

    const tokens = generateTokens(user);
    const userObj = user.toObject();
    delete userObj.passwordHash;

    return successResponse(res, { user: userObj, ...tokens }, 'Login successful');
  } catch (error) {
    next(error);
  }
}

/**
 * Refresh Access Token using Refresh Token
 * POST /api/auth/refresh
 */
export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new ApiError(400, 'Refresh token is required');
    }

    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.status !== 'active') {
      throw new ApiError(401, 'Invalid session or account inactive');
    }

    const tokens = generateTokens(user);
    return successResponse(res, tokens, 'Token refreshed successfully');
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid or expired refresh token'));
    }
    next(error);
  }
}

/**
 * Get current authenticated user profile
 * GET /api/auth/me
 */
export async function getMe(req, res, next) {
  try {
    return successResponse(res, { user: req.user }, 'Current user profile fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Logout
 * POST /api/auth/logout
 */
export async function logout(req, res, next) {
  try {
    return successResponse(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}
