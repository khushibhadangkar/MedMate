import { Router } from 'express';
import { getAdminAnalytics } from '../controllers/analyticsController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticate, authorizeRoles('ADMIN'), getAdminAnalytics);

export default router;
