import { Router } from 'express';
import { getMailbox, getThread, sendMessage, markThreadRead } from '../controllers/messageController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/mailbox', getMailbox);
router.get('/:applicationId', getThread);
router.post('/:applicationId/messages', sendMessage);
router.post('/:applicationId/read', markThreadRead);

export default router;
