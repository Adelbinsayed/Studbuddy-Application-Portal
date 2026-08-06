import { Router } from 'express';
import { getGuidelineByCountry } from '../controllers/guidelineController.js';

const router = Router();

/**
 * Public Guideline Routes
 */
router.get('/:country', getGuidelineByCountry);

export default router;
