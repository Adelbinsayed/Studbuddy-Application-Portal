import { Router } from 'express';
import {
  createApplication,
  getMyApplications,
  getApplicationById,
  uploadApplicationDocument,
  respondToOffer,
  contactApplicant,
} from '../controllers/applicationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';
import { uploadDocument } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Protect all application routes with JWT auth
router.use(authMiddleware);

router.post('/', rbacMiddleware('student', 'agent'), createApplication);
router.get('/', rbacMiddleware('student', 'agent'), getMyApplications);
router.get('/:id', getApplicationById);
router.post('/:id/documents', rbacMiddleware('student', 'agent', 'admin'), uploadDocument.single('file'), uploadApplicationDocument);
router.patch('/:id/respond-offer', rbacMiddleware('student'), respondToOffer);
router.post('/:id/contact', rbacMiddleware('admin', 'university'), contactApplicant);

export default router;
