import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { OtpPurpose, UserStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { validateBody } from '../middleware/validate';
import {
  createUserSession,
  optionalAuth,
  requireAuth,
  SESSION_COOKIE_NAME,
} from '../middleware/auth';
import { issueOtp, verifyOtp } from '../services/otpService';
import { emailTemplates, sendTransactionalEmail } from '../services/emailService';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email address is required').toLowerCase(),
    phone: z.string().trim().min(10, 'Valid phone number is required').max(20),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().optional(),
    acceptTerms: z.boolean().refine((v) => v === true, 'You must accept the Terms & Privacy Policy'),
  })
  .refine((d) => !d.confirmPassword || d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const verifyEmailSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().length(6, '6-digit OTP is required'),
});

const resendOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  purpose: z.enum(['REGISTRATION', 'PASSWORD_RESET']).default('REGISTRATION'),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const forgotSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().length(6),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});

// 1. Register -> creates PENDING user + sends real 6-digit email OTP
router.post('/register', authLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.status === UserStatus.ACTIVE) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const customerRole = await prisma.role.findUnique({ where: { name: 'CUSTOMER' } });
    if (!customerRole) {
      throw new AppError('System roles are not initialized.', 500);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: { name, phone, passwordHash, status: UserStatus.PENDING },
        })
      : await prisma.user.create({
          data: {
            name,
            email,
            phone,
            passwordHash,
            status: UserStatus.PENDING,
            roleId: customerRole.id,
            profile: { create: {} },
          },
        });

    const { otp, expiresInMinutes } = await issueOtp({
      userId: user.id,
      email: user.email,
      purpose: OtpPurpose.REGISTRATION,
    });

    const tpl = emailTemplates.otpVerification(user.name, otp, expiresInMinutes);
    await sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'REGISTRATION_OTP',
      html: tpl.html,
      text: tpl.text,
    });

    res.status(201).json({
      message: 'Verification OTP sent to your email address.',
      email: user.email,
      expiresInMinutes,
    });
  } catch (err) {
    next(err);
  }
});

// 2. Verify Email OTP -> activates user & creates HttpOnly session
router.post('/verify-email', authLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    await verifyOtp({ email, otp, purpose: OtpPurpose.REGISTRATION, consume: true });

    const user = await prisma.user.update({
      where: { email },
      data: { status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
      include: { role: true },
    });

    const token = await createUserSession(req, res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    });

    const tpl = emailTemplates.welcome(user.name);
    sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'WELCOME',
      html: tpl.html,
      text: tpl.text,
    }).catch(() => {});

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'EMAIL_VERIFIED',
        entityType: 'users',
        entityId: String(user.id),
        ipAddress: req.ip || null,
      },
    });

    res.json({
      message: 'Email verified successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
    });
  } catch (err) {
    next(err);
  }
});

// 3. Resend OTP
router.post('/resend-otp', authLimiter, validateBody(resendOtpSchema), async (req, res, next) => {
  try {
    const { email, purpose } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.json({ message: 'If an account exists for this email, a new verification code has been sent.' });
      return;
    }

    const otpPurpose =
      purpose === 'PASSWORD_RESET' ? OtpPurpose.PASSWORD_RESET : OtpPurpose.REGISTRATION;

    const { otp, expiresInMinutes } = await issueOtp({
      userId: user.id,
      email: user.email,
      purpose: otpPurpose,
    });

    const tpl =
      otpPurpose === OtpPurpose.PASSWORD_RESET
        ? emailTemplates.passwordResetOtp(user.name, otp, expiresInMinutes)
        : emailTemplates.otpVerification(user.name, otp, expiresInMinutes);

    await sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: otpPurpose === OtpPurpose.PASSWORD_RESET ? 'PASSWORD_RESET_OTP' : 'REGISTRATION_OTP',
      html: tpl.html,
      text: tpl.text,
    });

    res.json({ message: 'A new verification code has been sent to your email.', expiresInMinutes });
  } catch (err) {
    next(err);
  }
});

// 4. Login
router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === UserStatus.PENDING) {
      throw new AppError('Please verify your email address before logging in.', 403, 'EMAIL_NOT_VERIFIED');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new AppError('Your account is suspended. Contact support.', 403, 'ACCOUNT_SUSPENDED');
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const token = await createUserSession(req, res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        entityType: 'users',
        entityId: String(user.id),
        ipAddress: req.ip || null,
      },
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
    });
  } catch (err) {
    next(err);
  }
});

// 4b. Request Login OTP
router.post('/login-otp/request', authLimiter, validateBody(forgotSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return res.json({
        message: 'If an active account exists for this email, a 6-digit login code has been sent.',
      });
    }

    const { otp, expiresInMinutes } = await issueOtp({
      userId: user.id,
      email: user.email,
      purpose: OtpPurpose.LOGIN_2FA,
    });

    const tpl = emailTemplates.loginOtp(user.name, otp, expiresInMinutes);
    await sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'LOGIN_OTP',
      html: tpl.html,
      text: tpl.text,
    });

    res.json({ message: 'A 6-digit login code has been sent to your email.' });
  } catch (err) {
    next(err);
  }
});

// 4c. Verify Login OTP
router.post('/login-otp/verify', authLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new AppError('Invalid email or verification code.', 401);
    }

    await verifyOtp({ email, otp, purpose: OtpPurpose.LOGIN_2FA });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const token = await createUserSession(req, res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN_OTP',
        entityType: 'users',
        entityId: String(user.id),
        ipAddress: req.ip || null,
      },
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
    });
  } catch (err) {
    next(err);
  }
});

// 5. Logout
router.post('/logout', optionalAuth, async (req, res, next) => {
  try {
    if (req.authUser?.sessionId) {
      await prisma.session.update({
        where: { id: req.authUser.sessionId },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
});

// 6. Forgot Password -> send real OTP
router.post('/forgot-password', authLimiter, validateBody(forgotSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.json({ message: 'If an account exists for this email, a password reset OTP has been sent.' });
      return;
    }

    const { otp, expiresInMinutes } = await issueOtp({
      userId: user.id,
      email: user.email,
      purpose: OtpPurpose.PASSWORD_RESET,
    });

    const tpl = emailTemplates.passwordResetOtp(user.name, otp, expiresInMinutes);
    await sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'PASSWORD_RESET_OTP',
      html: tpl.html,
      text: tpl.text,
    });

    res.json({ message: 'Password reset OTP sent to your email.', expiresInMinutes });
  } catch (err) {
    next(err);
  }
});

// 7. Verify Reset OTP (non-consuming check)
router.post('/verify-reset-otp', authLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    await verifyOtp({
      email: req.body.email,
      otp: req.body.otp,
      purpose: OtpPurpose.PASSWORD_RESET,
      consume: false,
    });
    res.json({ valid: true });
  } catch (err) {
    next(err);
  }
});

// 8. Reset Password -> verifies & consumes OTP, revokes old sessions, sends confirmation email
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    await verifyOtp({ email, otp, purpose: OtpPurpose.PASSWORD_RESET, consume: true });

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const user = await prisma.user.update({
      where: { email },
      data: { passwordHash },
    });

    await prisma.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    const tpl = emailTemplates.passwordChanged(user.name);
    sendTransactionalEmail({
      to: user.email,
      subject: tpl.subject,
      templateName: 'PASSWORD_CHANGED',
      html: tpl.html,
      text: tpl.text,
    }).catch(() => {});

    res.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (err) {
    next(err);
  }
});

// 9. Current Session User
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.authUser!.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        role: { select: { name: true } },
        profile: true,
      },
    });
    res.json({ user: user ? { ...user, role: user.role.name } : null });
  } catch (err) {
    next(err);
  }
});

export default router;
