import { Router } from 'express';
import { createMedicalRecord, createPrescription, updatePrescriptionStatus, uploadReport } from '../controllers/medicalRecordController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', authorizeRoles('DOCTOR'), createMedicalRecord);
router.post('/prescriptions', authorizeRoles('DOCTOR'), createPrescription);
router.put('/prescriptions/:id/status', authorizeRoles('DOCTOR', 'ADMIN'), updatePrescriptionStatus);
router.post('/reports/upload', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), upload.single('report'), uploadReport);

export default router;
