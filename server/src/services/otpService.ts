import crypto from 'crypto';
import { OtpPurpose } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

export function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export async function issueOtp(params: {
  userId?: number;
  email: string;
  purpose: OtpPurpose;
}): Promise<{ otp: string; expiresInMinutes: number }> {
  const email = params.email.toLowerCase().trim();

  // Check resend cooldown
  const latest = await prisma.otpVerification.findFirst({
    where: { email, purpose: params.purpose, isUsed: false },
    orderBy: { createdAt: 'desc' },
  });

  if (latest) {
    const elapsedSec = (Date.now() - latest.createdAt.getTime()) / 1000;
    if (elapsedSec < env.OTP_RESEND_COOLDOWN_SECONDS) {
      const wait = Math.ceil(env.OTP_RESEND_COOLDOWN_SECONDS - elapsedSec);
      throw new AppError(`Please wait ${wait} seconds before requesting another OTP.`, 429, 'OTP_COOLDOWN');
    }
    // Invalidate previous unused OTPs for this email & purpose
    await prisma.otpVerification.updateMany({
      where: { email, purpose: params.purpose, isUsed: false },
      data: { isUsed: true },
    });
  }

  const otp = generateSixDigitOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.otpVerification.create({
    data: {
      userId: params.userId ?? null,
      email,
      otpHash,
      purpose: params.purpose,
      maxAttempts: env.OTP_MAX_ATTEMPTS,
      expiresAt,
    },
  });

  return { otp, expiresInMinutes: env.OTP_EXPIRY_MINUTES };
}

export async function verifyOtp(params: {
  email: string;
  otp: string;
  purpose: OtpPurpose;
  consume?: boolean;
}): Promise<{ id: number; userId: number | null }> {
  const email = params.email.toLowerCase().trim();
  const consume = params.consume ?? true;

  const record = await prisma.otpVerification.findFirst({
    where: { email, purpose: params.purpose, isUsed: false },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) {
    throw new AppError('No active verification code found. Please request a new OTP.', 400, 'OTP_NOT_FOUND');
  }

  if (record.expiresAt < new Date()) {
    await prisma.otpVerification.update({ where: { id: record.id }, data: { isUsed: true } });
    throw new AppError('This verification code has expired. Please request a new OTP.', 400, 'OTP_EXPIRED');
  }

  if (record.attemptCount >= record.maxAttempts) {
    await prisma.otpVerification.update({ where: { id: record.id }, data: { isUsed: true } });
    throw new AppError('Maximum verification attempts exceeded. Please request a new OTP.', 429, 'OTP_MAX_ATTEMPTS');
  }

  const providedHash = hashOtp(params.otp.trim());
  const valid = crypto.timingSafeEqual(Buffer.from(providedHash), Buffer.from(record.otpHash));

  if (!valid) {
    const nextAttempts = record.attemptCount + 1;
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: {
        attemptCount: nextAttempts,
        isUsed: nextAttempts >= record.maxAttempts,
      },
    });
    const remaining = Math.max(0, record.maxAttempts - nextAttempts);
    throw new AppError(`Invalid verification code. ${remaining} attempt(s) remaining.`, 400, 'OTP_INVALID');
  }

  if (consume) {
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { isUsed: true, usedAt: new Date() },
    });
  }

  return { id: record.id, userId: record.userId };
}
