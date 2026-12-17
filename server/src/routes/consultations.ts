import { Router } from 'express';
import { z } from 'zod';
import { ConsultationStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { optionalAuth, requireAuth, requireStaffOrAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/errorHandler';
import { emailTemplates, sendTransactionalEmail } from '../services/emailService';

const router = Router();

const bookSchema = z.object({
  serviceId: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(10).max(20),
  preferredDate: z.string().min(8),
  preferredTime: z.string().min(3).max(20),
  message: z.string().max(2000).optional(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(ConsultationStatus),
  adminNotes: z.string().max(2000).optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    const consultations = await prisma.consultation.findMany({
      where: isStaff ? {} : { customerId: req.authUser!.id },
      include: { service: { select: { name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ consultations });
  } catch (err) {
    next(err);
  }
});

router.post('/', optionalAuth, validateBody(bookSchema), async (req, res, next) => {
  try {
    const dateObj = new Date(req.body.preferredDate);
    if (Number.isNaN(dateObj.getTime())) {
      throw new AppError('Invalid preferred date.', 400);
    }

    // Conflict check inside transaction
    const consultation = await prisma.$transaction(async (tx) => {
      const conflict = await tx.consultation.findFirst({
        where: {
          preferredDate: dateObj,
          preferredTime: req.body.preferredTime,
          status: { in: [ConsultationStatus.CONFIRMED, ConsultationStatus.RESCHEDULED] },
        },
      });
      if (conflict) {
        throw new AppError('This date and time slot is already booked. Please choose another slot.', 409);
      }

      return tx.consultation.create({
        data: {
          customerId: req.authUser?.id ?? null,
          serviceId: req.body.serviceId ?? null,
          name: req.body.name,
          email: req.body.email,
          phone: req.body.phone,
          preferredDate: dateObj,
          preferredTime: req.body.preferredTime,
          message: req.body.message || null,
          status: ConsultationStatus.REQUESTED,
        },
      });
    });

    res.status(201).json({
      consultation,
      message: 'Consultation request submitted. It will be confirmed after admin review.',
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAuth, requireStaffOrAdmin, validateBody(updateStatusSchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const updated = await prisma.consultation.update({
      where: { id },
      data: {
        status: req.body.status,
        adminNotes: req.body.adminNotes,
        preferredDate: req.body.preferredDate ? new Date(req.body.preferredDate) : undefined,
        preferredTime: req.body.preferredTime,
      },
    });

    const dateStr = updated.preferredDate.toISOString().slice(0, 10);
    const tpl = emailTemplates.consultationUpdate(
      updated.name,
      dateStr,
      updated.preferredTime,
      updated.status
    );
    sendTransactionalEmail({
      to: updated.email,
      subject: tpl.subject,
      templateName: 'CONSULTATION_CONFIRMATION',
      html: tpl.html,
      text: tpl.text,
    }).catch(() => {});

    res.json({ consultation: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
