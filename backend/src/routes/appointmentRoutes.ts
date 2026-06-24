import { Router } from 'express';
import { getAppointments, createAppointment, updateAppointment } from '../controllers/appointmentController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getAppointments);
router.post('/', authorizeRoles('ADMIN', 'RECEPTIONIST', 'PATIENT'), createAppointment);
router.put('/:id', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), updateAppointment);

export default router;
