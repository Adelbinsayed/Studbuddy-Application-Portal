import { Router } from 'express';
import { getUniversities, getUniversityById } from '../controllers/universityController.js';

const router = Router();

/**
 * Public Catalog Routes
 */
router.get('/', getUniversities);
router.get('/:id', getUniversityById);

export default router;
