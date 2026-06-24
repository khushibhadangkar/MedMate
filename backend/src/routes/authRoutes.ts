import { Router } from 'express';
import { login, register, forgotPassword, getMe } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.get('/me', authenticate, getMe);

export default router;
