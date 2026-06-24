import { Response } from 'express';
import prisma from '../utils/db';
import bcrypt from 'bcryptjs';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../utils/auditLogger';

// GET /api/doctors
export const getDoctors = async (req: AuthenticatedRequest, res: Response) => {
  const { departmentId } = req.query;

  try {
    const whereClause: any = {};
    if (departmentId) {
      whereClause.departmentId = departmentId as string;
    }

    const doctors = await prisma.doctor.findMany({
      where: whereClause,
      include: {
        department: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ message: 'Internal server error while fetching doctors' });
  }
};

// GET /api/doctors/:id
export const getDoctorById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        department: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({ doctor });
  } catch (error) {
    console.error('Error fetching doctor details:', error);
    res.status(500).json({ message: 'Internal server error while fetching doctor details' });
  }
};

// POST /api/doctors (Admin only)
export const createDoctor = async (req: AuthenticatedRequest, res: Response) => {
  const { email, password, firstName, lastName, phone, departmentId, specialization, schedule } = req.body;

  if (!email || !password || !firstName || !lastName || !departmentId || !specialization) {
    return res.status(400).json({ message: 'Missing required details for onboarding doctor' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const defaultSchedule = schedule || '{"Monday":["09:00-17:00"],"Tuesday":["09:00-17:00"],"Wednesday":["09:00-17:00"],"Thursday":["09:00-17:00"],"Friday":["09:00-17:00"]}';

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: 'DOCTOR',
          firstName,
          lastName,
          phone,
        },
      });

      const doctor = await tx.doctor.create({
        data: {
          userId: user.id,
          departmentId,
          specialization,
          schedule: typeof defaultSchedule === 'object' ? JSON.stringify(defaultSchedule) : defaultSchedule,
        },
      });

      return { user, doctor };
    });

    await logAudit(
      req.user?.id || null,
      'DOCTOR_CREATE',
      `Onboarded doctor Dr. ${firstName} ${lastName} (Specialization: ${specialization})`,
      req.ip
    );

    res.status(201).json({
      message: 'Doctor onboarding successful',
      doctorId: result.doctor.id,
    });
  } catch (error) {
    console.error('Error creating doctor:', error);
    res.status(500).json({ message: 'Internal server error while registering doctor' });
  }
};

// PUT /api/doctors/:id
export const updateDoctor = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { firstName, lastName, phone, departmentId, specialization, schedule, isAvailable } = req.body;

  // Doctors can update their own details, Admins can update any doctor
  if (req.user?.role === 'DOCTOR' && req.user.doctorId !== id) {
    return res.status(403).json({ message: 'Access denied. You can only update your own profile.' });
  }

  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    await prisma.$transaction(async (tx) => {
      // Update User details
      await tx.user.update({
        where: { id: doctor.userId },
        data: {
          firstName: firstName !== undefined ? firstName : doctor.user.firstName,
          lastName: lastName !== undefined ? lastName : doctor.user.lastName,
          phone: phone !== undefined ? phone : doctor.user.phone,
        },
      });

      // Update Doctor details
      await tx.doctor.update({
        where: { id },
        data: {
          departmentId: departmentId !== undefined ? departmentId : doctor.departmentId,
          specialization: specialization !== undefined ? specialization : doctor.specialization,
          schedule: schedule !== undefined ? (typeof schedule === 'object' ? JSON.stringify(schedule) : schedule) : doctor.schedule,
          isAvailable: isAvailable !== undefined ? isAvailable : doctor.isAvailable,
        },
      });
    });

    await logAudit(
      req.user?.id || null,
      'DOCTOR_UPDATE',
      `Updated doctor profile for Dr. ${doctor.user.firstName} ${doctor.user.lastName} (ID: ${id})`,
      req.ip
    );

    res.json({ message: 'Doctor profile updated successfully' });
  } catch (error) {
    console.error('Error updating doctor:', error);
    res.status(500).json({ message: 'Internal server error while updating doctor details' });
  }
};

// DELETE /api/doctors/:id (Admin only)
export const deleteDoctor = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Delete the user which cascades to the doctor profile
    await prisma.user.delete({ where: { id: doctor.userId } });

    await logAudit(
      req.user?.id || null,
      'DOCTOR_DELETE',
      `Deleted doctor account for Dr. ${doctor.user.firstName} ${doctor.user.lastName} (ID: ${id})`,
      req.ip
    );

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    res.status(500).json({ message: 'Internal server error while deleting doctor' });
  }
};

// GET /api/departments
export const getDepartments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
    });
    res.json({ departments });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({ message: 'Internal server error while fetching departments' });
  }
};

// POST /api/departments (Admin only)
export const createDepartment = async (req: AuthenticatedRequest, res: Response) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Department name is required' });
  }

  try {
    const existingDep = await prisma.department.findUnique({ where: { name } });
    if (existingDep) {
      return res.status(400).json({ message: 'Department already exists' });
    }

    const department = await prisma.department.create({
      data: { name, description },
    });

    await logAudit(
      req.user?.id || null,
      'DEPARTMENT_CREATE',
      `Created department ${name}`,
      req.ip
    );

    res.status(201).json({ department });
  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({ message: 'Internal server error while creating department' });
  }
};
