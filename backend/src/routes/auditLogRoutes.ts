import { Router } from 'express';
import { getAuditLogs } from '../controllers/auditLogController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, authorizeRoles('ADMIN'), getAuditLogs);

export default router;
