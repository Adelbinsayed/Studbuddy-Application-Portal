import { Router } from 'express';
import { successResponse } from '../utils/apiResponse.js';

const router = Router();

/**
 * Health check endpoint
 * GET /health
 */
router.get('/health', (req, res) => {
  return successResponse(
    res,
    {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
    'StudyBuddy API server operational'
  );
});

export default router;
