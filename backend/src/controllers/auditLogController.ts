import { Response } from 'express';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// GET /api/audit-logs (Admin only)
export const getAuditLogs = async (req: AuthenticatedRequest, res: Response) => {
  const { search, page = '1', limit = '20' } = req.query;
  const pageNumber = parseInt(page as string, 10);
  const limitNumber = parseInt(limit as string, 10);
  const skip = (pageNumber - 1) * limitNumber;

  try {
    let whereClause: any = {};

    if (search) {
      const searchStr = search as string;
      whereClause = {
        OR: [
          { action: { contains: searchStr } },
          { details: { contains: searchStr } },
          { ipAddress: { contains: searchStr } },
          {
            user: {
              OR: [
                { email: { contains: searchStr } },
                { firstName: { contains: searchStr } },
                { lastName: { contains: searchStr } },
              ],
            },
          },
        ],
      };
    }

    const [logs, totalCount] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
        skip,
        take: limitNumber,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where: whereClause }),
    ]);

    res.json({
      logs,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limitNumber),
        currentPage: pageNumber,
        limit: limitNumber,
      },
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ message: 'Internal server error while fetching audit logs' });
  }
};
