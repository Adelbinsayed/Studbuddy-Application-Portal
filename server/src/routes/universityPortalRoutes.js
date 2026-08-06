import { Router } from 'express';
import {
  getUniversityInbox,
  updateApplicationStatus,
  issueOfferLetter,
  updateRoutingSettings,
} from '../controllers/universityPortalController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Protect with Auth + University Staff RBAC
router.use(authMiddleware, rbacMiddleware('university', 'admin'));

router.get('/applications', getUniversityInbox);
router.patch('/applications/:id/status', updateApplicationStatus);
router.post('/applications/:id/offer-letter', issueOfferLetter);
router.patch('/settings/routing', updateRoutingSettings);

export default router;
