import { Router } from 'express';
import {
  getAllApplications,
  forwardApplicationToUniversity,
  getPendingAccounts,
  approveAccount,
  getAllCommissions,
  approveCommission,
  getAuditLogs,
} from '../controllers/adminController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Require Super Admin Role for all Admin endpoints
router.use(authMiddleware, rbacMiddleware('admin'));

router.get('/applications', getAllApplications);
router.post('/applications/:id/forward-to-university', forwardApplicationToUniversity);
router.get('/accounts', getPendingAccounts);
router.patch('/accounts/:id/approve', approveAccount);
router.get('/commissions', getAllCommissions);
router.patch('/commissions/:id/approve', approveCommission);
router.get('/audit-logs', getAuditLogs);

export default router;
