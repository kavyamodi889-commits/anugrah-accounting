import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { EnquiryStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireStaffOrAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/errorHandler';
import { emailTemplates, sendTransactionalEmail } from '../services/emailService';

const router = Router();
router.use(requireAuth);

const createEnquirySchema = z.object({
  serviceSlug: z.string().min(1),
  customerNotes: z.string().max(3000).optional(),
  formData: z.record(z.unknown()).default({}),
});

const updateEnquirySchema = z.object({
  status: z.nativeEnum(EnquiryStatus).optional(),
  internalNotes: z.string().max(3000).optional(),
  estimatedFee: z.coerce.number().nonnegative().optional(),
});

const assignSchema = z.object({
  staffId: z.coerce.number().int().positive(),
  notes: z.string().max(1000).optional(),
});

const docRequestSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().max(1500).optional(),
});

// List enquiries (customers see only their own; staff/admin see all)
router.get('/', async (req, res, next) => {
  try {
    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    const where = isStaff ? {} : { customerId: req.authUser!.id };

    const enquiries = await prisma.serviceEnquiry.findMany({
      where,
      include: {
        service: { select: { id: true, name: true, slug: true } },
        customer: { select: { id: true, name: true, email: true, phone: true } },
        assignments: {
          include: { staff: { select: { id: true, name: true, email: true } } },
        },
        documentRequests: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

// Create enquiry
router.post('/', validateBody(createEnquirySchema), async (req, res, next) => {
  try {
    const service = await prisma.service.findUnique({ where: { slug: req.body.serviceSlug } });
    if (!service) throw new AppError('Selected service not found.', 404);

    const referenceNo = `ANG-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const enquiry = await prisma.serviceEnquiry.create({
      data: {
        referenceNo,
        customerId: req.authUser!.id,
        serviceId: service.id,
        customerNotes: req.body.customerNotes || null,
        formData: req.body.formData,
        status: EnquiryStatus.SUBMITTED,
      },
      include: { service: true },
    });

    await prisma.notification.create({
      data: {
        userId: req.authUser!.id,
        title: 'Enquiry Submitted',
        message: `Your ${service.name} request (${referenceNo}) has been submitted.`,
        type: 'success',
        actionUrl: '/dashboard',
      },
    });

    const tpl = emailTemplates.enquiryReceived(req.authUser!.name, service.name, referenceNo);
    sendTransactionalEmail({
      to: req.authUser!.email,
      subject: tpl.subject,
      templateName: 'ENQUIRY_RECEIVED',
      html: tpl.html,
      text: tpl.text,
    }).catch(() => {});

    res.status(201).json({ enquiry, message: 'Service enquiry submitted successfully.' });
  } catch (err) {
    next(err);
  }
});

// Get single enquiry (strict ownership check)
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const enquiry = await prisma.serviceEnquiry.findUnique({
      where: { id },
      include: {
        service: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
        documents: true,
        documentRequests: true,
        assignments: { include: { staff: { select: { id: true, name: true } } } },
      },
    });
    if (!enquiry) throw new AppError('Enquiry not found', 404);

    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    if (!isStaff && enquiry.customerId !== req.authUser!.id) {
      throw new AppError('Access denied', 403);
    }

    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
});

// Admin/Staff update enquiry status / notes
router.patch('/:id', requireStaffOrAdmin, validateBody(updateEnquirySchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const updated = await prisma.serviceEnquiry.update({
      where: { id },
      data: {
        status: req.body.status,
        internalNotes: req.body.internalNotes,
        estimatedFee: req.body.estimatedFee,
      },
      include: { customer: true },
    });

    if (req.body.status) {
      await prisma.notification.create({
        data: {
          userId: updated.customerId,
          title: `Enquiry ${updated.referenceNo} Updated`,
          message: `Status changed to ${req.body.status}.`,
          type: 'status_update',
          actionUrl: '/dashboard',
        },
      });
      const tpl = emailTemplates.statusUpdate(
        updated.customer.name,
        updated.referenceNo,
        req.body.status
      );
      sendTransactionalEmail({
        to: updated.customer.email,
        subject: tpl.subject,
        templateName: 'STATUS_UPDATE',
        html: tpl.html,
        text: tpl.text,
      }).catch(() => {});
    }

    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

// Assign staff
router.post('/:id/assign', requireStaffOrAdmin, validateBody(assignSchema), async (req, res, next) => {
  try {
    const assignment = await prisma.serviceAssignment.create({
      data: {
        enquiryId: Number(req.params.id),
        staffId: req.body.staffId,
        notes: req.body.notes || null,
      },
    });
    res.status(201).json({ assignment });
  } catch (err) {
    next(err);
  }
});

// Request additional document from customer
router.post('/:id/document-requests', requireStaffOrAdmin, validateBody(docRequestSchema), async (req, res, next) => {
  try {
    const enquiry = await prisma.serviceEnquiry.findUnique({ where: { id: Number(req.params.id) } });
    if (!enquiry) throw new AppError('Enquiry not found', 404);

    const docReq = await prisma.documentRequest.create({
      data: {
        enquiryId: enquiry.id,
        customerId: enquiry.customerId,
        title: req.body.title,
        description: req.body.description || null,
      },
    });

    await prisma.serviceEnquiry.update({
      where: { id: enquiry.id },
      data: { status: EnquiryStatus.DOCUMENTS_REQUIRED },
    });

    await prisma.notification.create({
      data: {
        userId: enquiry.customerId,
        title: 'Document Requested',
        message: `Please upload: ${req.body.title} for enquiry ${enquiry.referenceNo}.`,
        type: 'warning',
        actionUrl: '/dashboard',
      },
    });

    res.status(201).json({ documentRequest: docReq });
  } catch (err) {
    next(err);
  }
});

export default router;
