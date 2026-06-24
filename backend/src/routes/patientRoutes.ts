import { Router } from 'express';
import { getPatients, getPatientById, createPatient, updatePatient, deletePatient } from '../controllers/patientController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getPatients);
router.get('/:id', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getPatientById);
router.post('/', authorizeRoles('ADMIN', 'RECEPTIONIST'), createPatient);
router.put('/:id', authorizeRoles('ADMIN', 'RECEPTIONIST', 'PATIENT'), updatePatient);
router.delete('/:id', authorizeRoles('ADMIN'), deletePatient);

export default router;
