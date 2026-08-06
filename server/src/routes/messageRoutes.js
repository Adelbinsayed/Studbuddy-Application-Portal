import { Router } from 'express';
import { getThread, sendMessage } from '../controllers/messageController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/:applicationId', getThread);
router.post('/:applicationId/messages', sendMessage);

export default router;
