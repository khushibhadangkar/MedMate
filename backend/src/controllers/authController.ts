import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../utils/db';
import { signToken } from '../utils/jwt';
import { logAudit } from '../utils/auditLogger';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        doctor: true,
        patient: true,
      },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    await logAudit(user.id, 'USER_LOGIN', `User ${user.email} logged in successfully`, req.ip);

    // Return token and safe user details
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        doctorId: user.doctor?.id,
        patientId: user.patient?.id,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error during login' });
  }
};

export const register = async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, phone, role, patientDetails } = req.body;

  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const assignedRole = role || 'PATIENT'; // default to patient

    // Transactions to create user and profile
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: assignedRole,
          firstName,
          lastName,
          phone,
        },
      });

      if (assignedRole === 'PATIENT') {
        const dob = patientDetails?.dateOfBirth ? new Date(patientDetails.dateOfBirth) : new Date('1990-01-01');
        await tx.patient.create({
          data: {
            userId: newUser.id,
            dateOfBirth: dob,
            gender: patientDetails?.gender || 'Other',
            bloodType: patientDetails?.bloodType || 'Unknown',
            allergies: patientDetails?.allergies || '',
            emergencyName: patientDetails?.emergencyName || 'Emergency Contact',
            emergencyPhone: patientDetails?.emergencyPhone || phone || '',
            address: patientDetails?.address || '',
            medicalHistory: patientDetails?.medicalHistory || '',
          },
        });
      }

      return newUser;
    });

    // Fetch complete user details to log and return
    const userWithProfile = await prisma.user.findUnique({
      where: { id: result.id },
      include: {
        doctor: true,
        patient: true,
      },
    });

    await logAudit(
      result.id,
      'USER_REGISTER',
      `Registered user ${email} with role ${assignedRole}`,
      req.ip
    );

    const token = signToken({
      userId: result.id,
      email: result.email,
      role: result.role,
    });

    res.status(201).json({
      token,
      user: {
        id: result.id,
        email: result.email,
        role: result.role,
        firstName: result.firstName,
        lastName: result.lastName,
        phone: result.phone,
        doctorId: userWithProfile?.doctor?.id,
        patientId: userWithProfile?.patient?.id,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error during registration' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return 200 to prevent user enumeration
      return res.json({ message: 'If the email exists, a password reset link has been sent' });
    }

    await logAudit(user.id, 'PASSWORD_RESET_REQUEST', `Requested password reset for ${email}`, req.ip);
    
    // Simulate email dispatch
    res.json({ message: 'If the email exists, a password reset link has been sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  res.json({ user: req.user });
};
