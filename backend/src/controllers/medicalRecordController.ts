import { Response } from 'express';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../utils/auditLogger';
import path from 'path';

// POST /api/medical-records (Doctor only)
export const createMedicalRecord = async (req: AuthenticatedRequest, res: Response) => {
  const { patientId, appointmentId, diagnosis, notes, type } = req.body;
  const doctorId = req.user?.doctorId;

  if (!doctorId) {
    return res.status(403).json({ message: 'Only registered doctors can create medical records.' });
  }

  if (!patientId || !diagnosis) {
    return res.status(400).json({ message: 'Patient ID and Diagnosis are required' });
  }

  try {
    const record = await prisma.$transaction(async (tx) => {
      // 1. Create the MedicalRecord
      const medRec = await tx.medicalRecord.create({
        data: {
          patientId,
          doctorId,
          appointmentId: appointmentId || null,
          diagnosis,
          notes,
          type: type || 'DIAGNOSIS',
        },
      });

      // 2. If appointmentId is provided, auto-complete the appointment
      if (appointmentId) {
        await tx.appointment.update({
          where: { id: appointmentId },
          data: { status: 'COMPLETED' },
        });
      }

      return medRec;
    });

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (patient) {
      // Notify patient of new diagnosis/notes
      await prisma.notification.create({
        data: {
          userId: patient.userId,
          title: 'New Clinical Record Added',
          message: `Dr. ${req.user?.firstName} ${req.user?.lastName} added a new diagnosis/clinical note to your file.`,
          type: 'GENERAL',
        },
      });
    }

    await logAudit(
      req.user?.id || null,
      'MEDICAL_RECORD_CREATE',
      `Created medical record (ID: ${record.id}) for patient ID ${patientId}`,
      req.ip
    );

    res.status(201).json({ record });
  } catch (error) {
    console.error('Error creating medical record:', error);
    res.status(500).json({ message: 'Internal server error while creating medical record' });
  }
};

// POST /api/prescriptions (Doctor only)
export const createPrescription = async (req: AuthenticatedRequest, res: Response) => {
  const { medicalRecordId, patientId, medication, dosage, frequency, duration, notes } = req.body;
  const doctorId = req.user?.doctorId;

  if (!doctorId) {
    return res.status(403).json({ message: 'Only doctors can write prescriptions.' });
  }

  if (!patientId || !medication || !dosage || !frequency || !duration) {
    return res.status(400).json({ message: 'Missing fields required for prescription.' });
  }

  try {
    const prescription = await prisma.prescription.create({
      data: {
        medicalRecordId: medicalRecordId || null,
        patientId,
        doctorId,
        medication,
        dosage,
        frequency,
        duration,
        notes,
        status: 'ACTIVE',
      },
    });

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (patient) {
      await prisma.notification.create({
        data: {
          userId: patient.userId,
          title: 'New Prescription Available',
          message: `You have a new prescription for ${medication} prescribed by Dr. ${req.user?.firstName}.`,
          type: 'PRESCRIPTION',
        },
      });
    }

    await logAudit(
      req.user?.id || null,
      'PRESCRIPTION_CREATE',
      `Prescribed ${medication} to patient ID ${patientId}`,
      req.ip
    );

    res.status(201).json({ prescription });
  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({ message: 'Internal server error while writing prescription' });
  }
};

// PUT /api/prescriptions/:id (Doctor only)
export const updatePrescriptionStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // e.g. "DISCONTINUED", "COMPLETED", "ACTIVE"

  const doctorId = req.user?.doctorId;
  if (!doctorId && req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Access denied.' });
  }

  try {
    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: { patient: true },
    });

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const updatedPrescription = await prisma.prescription.update({
      where: { id },
      data: { status },
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: prescription.patient.userId,
        title: 'Prescription Status Updated',
        message: `Your prescription for ${prescription.medication} has been updated to ${status}.`,
        type: 'PRESCRIPTION',
      },
    });

    await logAudit(
      req.user?.id || null,
      'PRESCRIPTION_STATUS_UPDATE',
      `Updated status of prescription ID ${id} to ${status}`,
      req.ip
    );

    res.json({ prescription: updatedPrescription });
  } catch (error) {
    console.error('Error updating prescription status:', error);
    res.status(500).json({ message: 'Internal server error while updating prescription' });
  }
};

// POST /api/reports/upload (Doctor, Receptionist, Admin)
export const uploadReport = async (req: AuthenticatedRequest, res: Response) => {
  const { title, type, patientId, medicalRecordId } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  if (!title || !type || !patientId) {
    return res.status(400).json({ message: 'Title, type, and patient ID are required' });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Relative file path from backend/uploads to serve statically
    const filePath = `/uploads/${req.file.filename}`;
    const fileType = req.file.mimetype;
    const uploadedBy = req.user?.role === 'PATIENT'
      ? `Patient (${req.user?.firstName} ${req.user?.lastName})`
      : `Staff (${req.user?.firstName} ${req.user?.lastName})`;

    const report = await prisma.report.create({
      data: {
        medicalRecordId: medicalRecordId || null,
        patientId,
        title,
        type,
        filePath,
        fileType,
        uploadedBy,
      },
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: patient.userId,
        title: 'New Medical Report Uploaded',
        message: `Your report "${title}" has been uploaded to your file.`,
        type: 'REPORT',
      },
    });

    await logAudit(
      req.user?.id || null,
      'REPORT_UPLOAD',
      `Uploaded report "${title}" (ID: ${report.id}) for patient ID ${patientId}`,
      req.ip
    );

    res.status(201).json({ report });
  } catch (error) {
    console.error('Error uploading report:', error);
    res.status(500).json({ message: 'Internal server error during report upload' });
  }
};
