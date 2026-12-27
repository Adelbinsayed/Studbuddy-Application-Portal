import { Router } from 'express';
import {
  getAllApplications,
  forwardApplicationToUniversity,
  forwardOfferToStudent,
  submitOfferByAdmin,
  getAllStudentsAdmin,
  getStudentByIdAdmin,
  getPendingAccounts,
  approveAccount,
  getAllCommissions,
  approveCommission,
  getAuditLogs,
  createUniversityStaff,
  updateStudentRoutingOverride,
  updateUniversityRouting,
  getAnalytics,
} from '../controllers/adminController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Require Super Admin Role for all Admin endpoints
router.use(authMiddleware, rbacMiddleware('admin'));

router.get('/applications', getAllApplications);
router.post('/applications/:id/forward-to-university', forwardApplicationToUniversity);
router.post('/applications/:id/forward-to-student', forwardOfferToStudent);
router.post('/applications/:id/submit-offer', submitOfferByAdmin);
router.get('/students', getAllStudentsAdmin);
router.get('/students/:id', getStudentByIdAdmin);
router.post('/universities/:id/staff', createUniversityStaff);
router.patch('/universities/:id/routing', updateUniversityRouting);
router.patch('/students/:id/routing-override', updateStudentRoutingOverride);
router.get('/accounts', getPendingAccounts);
router.patch('/accounts/:id/approve', approveAccount);
router.get('/commissions', getAllCommissions);
router.patch('/commissions/:id/approve', approveCommission);
router.get('/audit-logs', getAuditLogs);
router.get('/analytics', getAnalytics);

export default router;
