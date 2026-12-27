import { Router } from 'express';
import { getUniversities, getUniversityById, smartFilterUniversities } from '../controllers/universityController.js';

const router = Router();

/**
 * Public Catalog Routes
 */
router.get('/', getUniversities);
router.post('/smart-filter', smartFilterUniversities);
router.get('/:id', getUniversityById);

export default router;
