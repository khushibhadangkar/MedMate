import { Router } from 'express';
import { getDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor, getDepartments, createDepartment } from '../controllers/doctorController';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getDoctors);
router.get('/departments', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getDepartments);
router.post('/departments', authorizeRoles('ADMIN'), createDepartment);
router.get('/:id', authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'), getDoctorById);
router.post('/', authorizeRoles('ADMIN'), createDoctor);
router.put('/:id', authorizeRoles('ADMIN', 'DOCTOR'), updateDoctor);
router.delete('/:id', authorizeRoles('ADMIN'), deleteDoctor);

export default router;
