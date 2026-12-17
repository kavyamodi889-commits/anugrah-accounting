import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { validateBody } from '../middleware/validate';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(20).optional(),
  service_interest: z.string().trim().max(150).optional(),
  message: z.string().trim().min(5).max(3000),
});

const feedbackSchema = z.object({
  service_used: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  feedback_text: z.string().trim().min(5).max(1500),
});

router.get('/services', async (_req, res, next) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      include: { category: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.get('/services/:slug', async (req, res, next) => {
  try {
    const service = await prisma.service.findUnique({
      where: { slug: req.params.slug },
      include: { category: true },
    });
    if (!service) throw new AppError('Service not found', 404);
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

router.get('/feedback', async (_req, res) => {
  try {
    const rows = await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      take: 12,
    });
    res.json({
      feedbacks: rows.map((r) => ({
        id: r.id,
        user_name: r.clientName,
        service_used: r.serviceUsed,
        rating: r.rating,
        feedback_text: r.feedbackText,
        admin_response: r.adminResponse,
      })),
    });
  } catch (err) {
    console.warn('Public feedback fallback (DB unavailable):', (err as Error).message);
    res.json({ feedbacks: [] });
  }
});

router.post('/contact', optionalAuth, validateBody(contactSchema), async (req, res, next) => {
  try {
    await prisma.contactEnquiry.create({
      data: {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone || null,
        serviceInterest: req.body.service_interest || null,
        message: req.body.message,
      },
    });
    res.status(201).json({ message: 'Thank you! Your enquiry has been received.' });
  } catch (err) {
    next(err);
  }
});

router.post('/feedback', requireAuth, validateBody(feedbackSchema), async (req, res, next) => {
  try {
    await prisma.testimonial.create({
      data: {
        userId: req.authUser!.id,
        clientName: req.authUser!.name,
        serviceUsed: req.body.service_used,
        rating: req.body.rating,
        feedbackText: req.body.feedback_text,
        isPublished: false,
      },
    });
    res.status(201).json({ message: 'Thank you for your feedback! It will appear once reviewed.' });
  } catch (err) {
    next(err);
  }
});

router.get('/faqs', async (_req, res) => {
  try {
    const faqs = await prisma.faq.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ faqs });
  } catch (err) {
    console.warn('Public FAQs fallback (DB unavailable):', (err as Error).message);
    res.json({ faqs: [] });
  }
});

router.get('/settings', async (_req, res, next) => {
  try {
    const rows = await prisma.websiteSetting.findMany();
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

export default router;
