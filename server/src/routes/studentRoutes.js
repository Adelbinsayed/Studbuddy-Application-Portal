import { Router } from 'express';
import { getProfile, updateProfile, getMatchScore, getVisaPrediction } from '../controllers/studentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Require Student role for all endpoints
router.use(authMiddleware, rbacMiddleware('student'));

/**
 * Student Profile Routes
 */
router.get('/me', getProfile);
router.put('/me/profile', updateProfile);
router.post('/me/match/:courseId', getMatchScore);
router.post('/me/visa-prediction/:country', getVisaPrediction);

export default router;
