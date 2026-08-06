import { Router } from 'express';
import { getServices } from '../controllers/serviceController.js';

const router = Router();

// Public services marketplace endpoint
router.get('/', getServices);

export default router;
