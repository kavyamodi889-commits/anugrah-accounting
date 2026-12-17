import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requirePermission, requireStaffOrAdmin } from '../middleware/auth';

const router = Router();
router.use(requireAuth, requireStaffOrAdmin);

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      customersCount,
      newEnquiries,
      inProgress,
      completed,
      pendingDocRequests,
      consultationsCount,
      recentAudit,
      statusGroups,
    ] = await Promise.all([
      prisma.user.count({ where: { role: { name: 'CUSTOMER' } } }),
      prisma.serviceEnquiry.count({ where: { status: 'SUBMITTED' } }),
      prisma.serviceEnquiry.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.serviceEnquiry.count({ where: { status: 'COMPLETED' } }),
      prisma.documentRequest.count({ where: { isFulfilled: false } }),
      prisma.consultation.count({ where: { status: 'REQUESTED' } }),
      prisma.auditLog.findMany({
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
      prisma.serviceEnquiry.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    res.json({
      metrics: {
        customersCount,
        newEnquiries,
        inProgress,
        completed,
        pendingDocRequests,
        consultationsCount,
      },
      statusBreakdown: statusGroups.map((g) => ({
        status: g.status,
        count: g._count._all,
      })),
      recentAudit,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', requirePermission('customers.manage'), async (_req, res, next) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: { name: 'CUSTOMER' } },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        profile: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

router.get('/staff', async (_req, res, next) => {
  try {
    const staff = await prisma.user.findMany({
      where: { role: { name: { in: ['SUPER_ADMIN', 'ADMIN', 'STAFF'] } } },
      select: { id: true, name: true, email: true, role: { select: { name: true } } },
    });
    res.json({ staff });
  } catch (err) {
    next(err);
  }
});

router.get('/testimonials', requirePermission('cms.manage'), async (_req, res, next) => {
  try {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ testimonials });
  } catch (err) {
    next(err);
  }
});

router.patch('/testimonials/:id', requirePermission('cms.manage'), async (req, res, next) => {
  try {
    const updated = await prisma.testimonial.update({
      where: { id: Number(req.params.id) },
      data: {
        isPublished: req.body.isPublished,
        adminResponse: req.body.adminResponse,
      },
    });
    res.json({ testimonial: updated });
  } catch (err) {
    next(err);
  }
});

router.get('/faqs', requirePermission('cms.manage'), async (_req, res, next) => {
  try {
    const faqs = await prisma.faq.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
});

router.post('/faqs', requirePermission('cms.manage'), async (req, res, next) => {
  try {
    const faq = await prisma.faq.create({
      data: {
        category: req.body.category || 'General',
        question: req.body.question,
        answer: req.body.answer,
        sortOrder: Number(req.body.sortOrder || 0),
      },
    });
    res.status(201).json({ faq });
  } catch (err) {
    next(err);
  }
});

router.patch('/settings', requirePermission('settings.manage'), async (req, res, next) => {
  try {
    const entries = Object.entries((req.body.settings || {}) as Record<string, string>);
    for (const [key, value] of entries) {
      await prisma.websiteSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }
    res.json({ message: 'Settings updated.' });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', requirePermission('audit.view'), async (_req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

router.get('/email-logs', requirePermission('audit.view'), async (_req, res, next) => {
  try {
    const logs = await prisma.emailLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
