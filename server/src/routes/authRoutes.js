import { Router } from 'express';
import { register, login, refresh, getMe, logout } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * Public Auth Routes
 */
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);

/**
 * Protected Auth Routes
 */
router.get('/me', authMiddleware, getMe);
router.post('/logout', authMiddleware, logout);

export default router;
