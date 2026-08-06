import { Router } from 'express';
import {
  createApplication,
  getMyApplications,
  getApplicationById,
  uploadApplicationDocument,
} from '../controllers/applicationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { uploadDocument } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Protect all application routes with JWT auth
router.use(authMiddleware);

router.post('/', createApplication);
router.get('/', getMyApplications);
router.get('/:id', getApplicationById);
router.post('/:id/documents', uploadDocument.single('file'), uploadApplicationDocument);

export default router;
