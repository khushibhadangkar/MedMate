import { Response } from 'express';
import prisma from '../utils/db';
import bcrypt from 'bcryptjs';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../utils/auditLogger';

// GET /api/patients
export const getPatients = async (req: AuthenticatedRequest, res: Response) => {
  const { search, page = '1', limit = '10' } = req.query;
  const pageNumber = parseInt(page as string, 10);
  const limitNumber = parseInt(limit as string, 10);
  const skip = (pageNumber - 1) * limitNumber;

  try {
    let whereClause: any = {};

    if (search) {
      const searchStr = search as string;
      whereClause = {
        OR: [
          { user: { firstName: { contains: searchStr } } },
          { user: { lastName: { contains: searchStr } } },
          { user: { phone: { contains: searchStr } } },
          { id: { contains: searchStr } },
        ],
      };
    }

    // If patient, restrict to their own profile
    if (req.user?.role === 'PATIENT') {
      whereClause = { id: req.user.patientId };
    }

    const [patients, totalCount] = await prisma.$transaction([
      prisma.patient.findMany({
        where: whereClause,
        include: {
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
        skip,
        take: limitNumber,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.patient.count({ where: whereClause }),
    ]);

    res.json({
      patients,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limitNumber),
        currentPage: pageNumber,
        limit: limitNumber,
      },
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ message: 'Internal server error while fetching patients' });
  }
};

// GET /api/patients/:id
export const getPatientById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  // Patient role can only view their own file
  if (req.user?.role === 'PATIENT' && req.user.patientId !== id) {
    return res.status(403).json({ message: 'Access denied. You can only view your own records.' });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        appointments: {
          include: {
            doctor: {
              include: {
                user: {
                  select: { firstName: true, lastName: true },
                },
              },
            },
          },
          orderBy: { dateTime: 'desc' },
        },
        medicalRecords: {
          include: {
            doctor: {
              include: {
                user: { select: { firstName: true, lastName: true } },
              },
            },
            prescriptions: true,
            reports: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        prescriptions: {
          include: {
            doctor: {
              include: {
                user: { select: { firstName: true, lastName: true } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        reports: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Build chronological visit and activity timeline
    // This aggregates appointments, medical records, and reports
    const timeline: any[] = [];

    patient.appointments.forEach((app) => {
      timeline.push({
        id: app.id,
        type: 'APPOINTMENT',
        date: app.dateTime,
        title: `Appointment for ${app.reason}`,
        description: `Status: ${app.status}. Doctor: Dr. ${app.doctor.user.firstName} ${app.doctor.user.lastName}`,
        notes: app.notes,
        metadata: { status: app.status },
      });
    });

    patient.medicalRecords.forEach((rec) => {
      timeline.push({
        id: rec.id,
        type: 'MEDICAL_RECORD',
        date: rec.createdAt,
        title: `Clinical Diagnosis: ${rec.diagnosis}`,
        description: `Doctor: Dr. ${rec.doctor.user.firstName} ${rec.doctor.user.lastName}`,
        notes: rec.notes,
        metadata: { recordType: rec.type },
      });
    });

    patient.reports.forEach((rep) => {
      timeline.push({
        id: rep.id,
        type: 'REPORT',
        date: rep.createdAt,
        title: `Report Uploaded: ${rep.title}`,
        description: `Uploaded by ${rep.uploadedBy}. Type: ${rep.type}`,
        notes: null,
        metadata: { filePath: rep.filePath, fileType: rep.fileType },
      });
    });

    // Sort timeline descending by date
    timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json({
      patient,
      timeline,
    });
  } catch (error) {
    console.error('Error fetching patient details:', error);
    res.status(500).json({ message: 'Internal server error while fetching patient profile' });
  }
};

// POST /api/patients
export const createPatient = async (req: AuthenticatedRequest, res: Response) => {
  const { email, password, firstName, lastName, phone, dateOfBirth, gender, bloodType, allergies, emergencyName, emergencyPhone, address, medicalHistory } = req.body;

  if (!email || !firstName || !lastName || !dateOfBirth || !emergencyName || !emergencyPhone) {
    return res.status(400).json({ message: 'Missing required registration details' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const defaultPassword = password || 'password123';
    const passwordHash = bcrypt.hashSync(defaultPassword, 10);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: 'PATIENT',
          firstName,
          lastName,
          phone,
        },
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          dateOfBirth: new Date(dateOfBirth),
          gender,
          bloodType,
          allergies,
          emergencyName,
          emergencyPhone,
          address,
          medicalHistory,
        },
      });

      return { user, patient };
    });

    await logAudit(
      req.user?.id || null,
      'PATIENT_CREATE',
      `Registered patient ${firstName} ${lastName} (Email: ${email})`,
      req.ip
    );

    res.status(201).json({
      message: 'Patient registered successfully',
      patientId: result.patient.id,
    });
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(500).json({ message: 'Internal server error while registering patient' });
  }
};

// PUT /api/patients/:id
export const updatePatient = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { firstName, lastName, phone, dateOfBirth, gender, bloodType, allergies, emergencyName, emergencyPhone, address, medicalHistory } = req.body;

  if (req.user?.role === 'PATIENT' && req.user.patientId !== id) {
    return res.status(403).json({ message: 'Access denied. You can only update your own details.' });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    await prisma.$transaction(async (tx) => {
      // Update User fields
      await tx.user.update({
        where: { id: patient.userId },
        data: {
          firstName: firstName !== undefined ? firstName : patient.user.firstName,
          lastName: lastName !== undefined ? lastName : patient.user.lastName,
          phone: phone !== undefined ? phone : patient.user.phone,
        },
      });

      // Update Patient fields
      await tx.patient.update({
        where: { id },
        data: {
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : patient.dateOfBirth,
          gender: gender !== undefined ? gender : patient.gender,
          bloodType: bloodType !== undefined ? bloodType : patient.bloodType,
          allergies: allergies !== undefined ? allergies : patient.allergies,
          emergencyName: emergencyName !== undefined ? emergencyName : patient.emergencyName,
          emergencyPhone: emergencyPhone !== undefined ? emergencyPhone : patient.emergencyPhone,
          address: address !== undefined ? address : patient.address,
          medicalHistory: medicalHistory !== undefined ? medicalHistory : patient.medicalHistory,
        },
      });
    });

    await logAudit(
      req.user?.id || null,
      'PATIENT_UPDATE',
      `Updated profile for patient ${patient.user.firstName} ${patient.user.lastName} (ID: ${id})`,
      req.ip
    );

    res.json({ message: 'Patient profile updated successfully' });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ message: 'Internal server error while updating patient profile' });
  }
};

// DELETE /api/patients/:id
export const deletePatient = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Delete the user which cascades to the patient profile
    await prisma.user.delete({ where: { id: patient.userId } });

    await logAudit(
      req.user?.id || null,
      'PATIENT_DELETE',
      `Deleted patient user account ${patient.user.firstName} ${patient.user.lastName} (ID: ${id})`,
      req.ip
    );

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ message: 'Internal server error while deleting patient' });
  }
};
