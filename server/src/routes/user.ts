import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/errorHandler';
import { emailTemplates, sendTransactionalEmail } from '../services/emailService';

const router = Router();
router.use(requireAuth);

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(20),
  companyName: z.string().trim().max(255).optional().nullable(),
  gstin: z.string().trim().max(15).optional().nullable(),
  panNumber: z.string().trim().max(10).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  pincode: z.string().trim().max(10).optional().nullable(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

router.get('/dashboard', async (req, res, next) => {
  try {
    const uid = req.authUser!.id;
    const [enquiries, documents, docRequests, consultations, notifications] = await Promise.all([
      prisma.serviceEnquiry.findMany({
        where: { customerId: uid },
        include: { service: { select: { name: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.document.findMany({
        where: { customerId: uid },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.documentRequest.findMany({
        where: { customerId: uid, isFulfilled: false },
        include: { enquiry: { select: { referenceNo: true } } },
      }),
      prisma.consultation.findMany({
        where: { customerId: uid },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.findMany({
        where: { userId: uid },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    res.json({
      stats: {
        totalEnquiries: enquiries.length,
        inProgress: enquiries.filter((e) => e.status === 'IN_PROGRESS' || e.status === 'UNDER_REVIEW').length,
        completed: enquiries.filter((e) => e.status === 'COMPLETED').length,
        pendingDocRequests: docRequests.length,
        documentsCount: documents.length,
        unreadNotifications: notifications.filter((n) => !n.isRead).length,
      },
      enquiries,
      documents,
      documentRequests: docRequests,
      consultations,
      notifications,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', validateBody(profileSchema), async (req, res, next) => {
  try {
    const uid = req.authUser!.id;
    const user = await prisma.user.update({
      where: { id: uid },
      data: {
        name: req.body.name,
        phone: req.body.phone,
        profile: {
          upsert: {
            create: {
              companyName: req.body.companyName ?? null,
              gstin: req.body.gstin ?? null,
              panNumber: req.body.panNumber ?? null,
              address: req.body.address ?? null,
              city: req.body.city ?? null,
              state: req.body.state ?? null,
              pincode: req.body.pincode ?? null,
            },
            update: {
              companyName: req.body.companyName ?? null,
              gstin: req.body.gstin ?? null,
              panNumber: req.body.panNumber ?? null,
              address: req.body.address ?? null,
              city: req.body.city ?? null,
              state: req.body.state ?? null,
              pincode: req.body.pincode ?? null,
            },
          },
        },
      },
      include: { profile: true },
    });

    res.json({ user, message: 'Profile updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.post('/change-password', validateBody(changePasswordSchema), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.authUser!.id } });
    if (!user) throw new AppError('User not found', 404);

    const valid = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
    if (!valid) throw new AppError('Current password is incorrect.', 400);

    const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

    const tpl = emailTemplates.passwordChanged(user.name);
    sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'PASSWORD_CHANGED',
      html: tpl.html,
      text: tpl.text,
    }).catch(() => {});

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
