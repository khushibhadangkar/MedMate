import { Response } from 'express';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logAudit } from '../utils/auditLogger';

// GET /api/appointments
export const getAppointments = async (req: AuthenticatedRequest, res: Response) => {
  const { status, doctorId, patientId, search } = req.query;

  try {
    const whereClause: any = {};

    // Apply role-based visibility filters
    if (req.user?.role === 'PATIENT') {
      whereClause.patientId = req.user.patientId;
    } else if (req.user?.role === 'DOCTOR') {
      whereClause.doctorId = req.user.doctorId;
    } else {
      // Admins and Receptionists can filter by doctorId or patientId explicitly
      if (doctorId) whereClause.doctorId = doctorId as string;
      if (patientId) whereClause.patientId = patientId as string;
    }

    if (status) {
      whereClause.status = status as string;
    }

    if (search) {
      const searchStr = search as string;
      whereClause.OR = [
        { patient: { user: { firstName: { contains: searchStr } } } },
        { patient: { user: { lastName: { contains: searchStr } } } },
        { doctor: { user: { firstName: { contains: searchStr } } } },
        { doctor: { user: { lastName: { contains: searchStr } } } },
        { reason: { contains: searchStr } },
      ];
    }

    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      include: {
        patient: {
          include: {
            user: {
              select: { firstName: true, lastName: true, phone: true, email: true },
            },
          },
        },
        doctor: {
          include: {
            department: true,
            user: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
      orderBy: { dateTime: 'desc' },
    });

    res.json({ appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Internal server error while fetching appointments' });
  }
};

// POST /api/appointments
export const createAppointment = async (req: AuthenticatedRequest, res: Response) => {
  const { patientId, doctorId, dateTime, reason, notes } = req.body;

  if (!patientId || !doctorId || !dateTime || !reason) {
    return res.status(400).json({ message: 'Missing fields for scheduling appointment' });
  }

  // Patients can only book for themselves
  if (req.user?.role === 'PATIENT' && req.user.patientId !== patientId) {
    return res.status(403).json({ message: 'Access denied. You can only schedule appointments for yourself.' });
  }

  try {
    // Check if doctor exists and is available
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { user: true },
    });

    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ message: 'Selected doctor is not available for appointments' });
    }

    // Check if patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (!patient) {
      return res.status(404).json({ message: 'Selected patient does not exist' });
    }

    // Create the appointment (default state PENDING)
    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        dateTime: new Date(dateTime),
        reason,
        notes,
        status: req.user?.role === 'PATIENT' ? 'PENDING' : 'CONFIRMED', // Auto-confirm if booked by receptionist/doctor/admin
      },
    });

    // Notify doctor and patient
    await prisma.notification.createMany({
      data: [
        {
          userId: doctor.userId,
          title: 'New Appointment Booked',
          message: `Appointment scheduled with ${patient.user.firstName} ${patient.user.lastName} on ${new Date(dateTime).toLocaleString()}`,
          type: 'APPOINTMENT',
        },
        {
          userId: patient.userId,
          title: 'Appointment Request Submitted',
          message: `Your appointment with Dr. ${doctor.user.firstName} ${doctor.user.lastName} is ${req.user?.role === 'PATIENT' ? 'pending approval' : 'confirmed'} for ${new Date(dateTime).toLocaleString()}`,
          type: 'APPOINTMENT',
        },
      ],
    });

    await logAudit(
      req.user?.id || null,
      'APPOINTMENT_CREATE',
      `Booked appointment (ID: ${appointment.id}) for patient ${patient.user.firstName} with Dr. ${doctor.user.firstName}`,
      req.ip
    );

    res.status(201).json({ appointment });
  } catch (error) {
    console.error('Error scheduling appointment:', error);
    res.status(500).json({ message: 'Internal server error while scheduling appointment' });
  }
};

// PUT /api/appointments/:id
export const updateAppointment = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { dateTime, reason, status, notes } = req.body;

  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Security check: patients can only update their own appointments, and can only cancel them
    if (req.user?.role === 'PATIENT') {
      if (req.user.patientId !== appointment.patientId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      // Patients can only cancel their appointments
      if (status && status !== 'CANCELLED') {
        return res.status(403).json({ message: 'Patients can only cancel appointments. Rescheduling requires staff assistance.' });
      }
    }

    // Update appointment
    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        dateTime: dateTime ? new Date(dateTime) : appointment.dateTime,
        reason: reason !== undefined ? reason : appointment.reason,
        status: status !== undefined ? status : appointment.status,
        notes: notes !== undefined ? notes : appointment.notes,
      },
    });

    // Notify users of changes
    const notificationsToCreate = [];
    
    if (status && status !== appointment.status) {
      notificationsToCreate.push({
        userId: appointment.patient.user.id,
        title: `Appointment Status Updated`,
        message: `Your appointment with Dr. ${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName} has been marked as ${status}.`,
        type: 'APPOINTMENT',
      });
      notificationsToCreate.push({
        userId: appointment.doctor.user.id,
        title: `Appointment Status Updated`,
        message: `Appointment with patient ${appointment.patient.user.firstName} ${appointment.patient.user.lastName} has been marked as ${status}.`,
        type: 'APPOINTMENT',
      });
    } else if (dateTime) {
      notificationsToCreate.push({
        userId: appointment.patient.user.id,
        title: `Appointment Rescheduled`,
        message: `Your appointment with Dr. ${appointment.doctor.user.firstName} has been rescheduled to ${new Date(dateTime).toLocaleString()}`,
        type: 'APPOINTMENT',
      });
    }

    if (notificationsToCreate.length > 0) {
      await prisma.notification.createMany({ data: notificationsToCreate });
    }

    await logAudit(
      req.user?.id || null,
      'APPOINTMENT_UPDATE',
      `Updated appointment (ID: ${id}) details or status to ${status || appointment.status}`,
      req.ip
    );

    res.json({ appointment: updatedAppointment });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: 'Internal server error while updating appointment' });
  }
};
