import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Router } from 'express';
import multer from 'multer';
import { DocumentStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { requireAuth, requireStaffOrAdmin } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
router.use(requireAuth);

const PRIVATE_UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/anugrah_private_uploads'
  : path.join(__dirname, '..', '..', 'private_uploads');
if (!fs.existsSync(PRIVATE_UPLOADS_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, PRIVATE_UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIMES.has(file.mimetype) || !ALLOWED_EXTS.has(ext)) {
      return cb(new AppError('Only PDF, JPG, PNG, and WEBP files are permitted.', 400));
    }
    cb(null, true);
  },
});

router.get('/', async (req, res, next) => {
  try {
    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    const docs = await prisma.document.findMany({
      where: isStaff ? {} : { customerId: req.authUser!.id },
      include: {
        customer: { select: { id: true, name: true, email: true } },
        enquiry: { select: { id: true, referenceNo: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ documents: docs });
  } catch (err) {
    next(err);
  }
});

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('File is required.', 400);
    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    const targetCustomerId =
      isStaff && req.body.customerId ? Number(req.body.customerId) : req.authUser!.id;

    const doc = await prisma.document.create({
      data: {
        customerId: targetCustomerId,
        uploadedById: req.authUser!.id,
        enquiryId: req.body.enquiryId ? Number(req.body.enquiryId) : null,
        documentType: String(req.body.documentType || 'Supporting Document'),
        originalName: req.file.originalname,
        storageKey: req.file.filename,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
      },
    });

    await prisma.documentAccessLog.create({
      data: {
        documentId: doc.id,
        userId: req.authUser!.id,
        action: 'UPLOAD',
        ipAddress: req.ip || null,
      },
    });

    res.status(201).json({ document: doc });
  } catch (err) {
    next(err);
  }
});

// Controlled private download (never exposed via public static URL)
router.get('/:id/download', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const doc = await prisma.document.findUnique({ where: { id } });
    if (!doc) throw new AppError('Document not found', 404);

    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser!.role);
    if (!isStaff && doc.customerId !== req.authUser!.id) {
      throw new AppError('Access denied', 403);
    }

    const fullPath = path.join(PRIVATE_UPLOADS_DIR, path.basename(doc.storageKey));
    if (!fs.existsSync(fullPath)) {
      throw new AppError('Document file is missing from storage.', 404);
    }

    await prisma.documentAccessLog.create({
      data: {
        documentId: doc.id,
        userId: req.authUser!.id,
        action: 'DOWNLOAD',
        ipAddress: req.ip || null,
      },
    });

    res.download(fullPath, doc.originalName);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireStaffOrAdmin, async (req, res, next) => {
  try {
    const status = req.body.status as DocumentStatus;
    const doc = await prisma.document.update({
      where: { id: Number(req.params.id) },
      data: { status, reviewNote: req.body.reviewNote || null },
    });
    res.json({ document: doc });
  } catch (err) {
    next(err);
  }
});

export default router;
