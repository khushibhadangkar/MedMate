import prisma from './db';

export const logAudit = async (userId: string | null, action: string, details: string, ipAddress?: string) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress: ipAddress || '127.0.0.1',
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};
