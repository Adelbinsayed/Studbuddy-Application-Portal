import { Router } from 'express';
import { createUniversity, updateUniversity, deleteUniversity } from '../controllers/universityController.js';
import { createCourse, updateCourse, deleteCourse } from '../controllers/courseController.js';
import { upsertGuideline } from '../controllers/guidelineController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Protect all admin catalog routes with Auth + Admin RBAC
router.use(authMiddleware, rbacMiddleware('admin'));

/**
 * Admin University Management
 */
router.post('/universities', createUniversity);
router.put('/universities/:id', updateUniversity);
router.delete('/universities/:id', deleteUniversity);

/**
 * Admin Course Management
 */
router.post('/courses', createCourse);
router.put('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);

/**
 * Admin Guidelines Management
 */
router.post('/guidelines', upsertGuideline);

export default router;
