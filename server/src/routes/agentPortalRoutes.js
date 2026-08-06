import { Router } from 'express';
import {
  createStudentLead,
  getStudentLeads,
  getAgentApplications,
  getAgentCommissions,
  claimCommission,
} from '../controllers/agentPortalController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';

const router = Router();

// Protect with Auth + Agent RBAC
router.use(authMiddleware, rbacMiddleware('agent', 'admin'));

router.post('/students', createStudentLead);
router.get('/students', getStudentLeads);
router.get('/applications', getAgentApplications);
router.get('/commissions', getAgentCommissions);
router.post('/commissions/:id/claim', claimCommission);

export default router;
