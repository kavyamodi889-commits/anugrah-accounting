import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OtpPurpose } from '@prisma/client';

// In-memory store mocking Prisma otpVerification table
interface OtpRow {
  id: number;
  userId: number | null;
  email: string;
  otpHash: string;
  purpose: OtpPurpose;
  attemptCount: number;
  maxAttempts: number;
  isUsed: boolean;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

const rows: OtpRow[] = [];
let seq = 1;

vi.mock('../src/lib/prisma', () => ({
  prisma: {
    otpVerification: {
      findFirst: vi.fn(async ({ where }: { where: Partial<OtpRow> }) => {
        const matches = rows.filter(
          (r) =>
            r.email === where.email &&
            r.purpose === where.purpose &&
            r.isUsed === where.isUsed
        );
        return matches.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] || null;
      }),
      create: vi.fn(async ({ data }: { data: Omit<OtpRow, 'id' | 'attemptCount' | 'isUsed' | 'usedAt' | 'createdAt'> }) => {
        const row: OtpRow = {
          id: seq++,
          userId: data.userId ?? null,
          email: data.email,
          otpHash: data.otpHash,
          purpose: data.purpose,
          attemptCount: 0,
          maxAttempts: data.maxAttempts ?? 5,
          isUsed: false,
          expiresAt: data.expiresAt,
          usedAt: null,
          createdAt: new Date(),
        };
        rows.push(row);
        return row;
      }),
      update: vi.fn(async ({ where, data }: { where: { id: number }; data: Partial<OtpRow> }) => {
        const target = rows.find((r) => r.id === where.id);
        if (target) Object.assign(target, data);
        return target;
      }),
      updateMany: vi.fn(async ({ where, data }: { where: Partial<OtpRow>; data: Partial<OtpRow> }) => {
        let count = 0;
        for (const r of rows) {
          if (r.email === where.email && r.purpose === where.purpose && r.isUsed === where.isUsed) {
            Object.assign(r, data);
            count++;
          }
        }
        return { count };
      }),
    },
  },
}));

import { issueOtp, verifyOtp } from '../src/services/otpService';

describe('OTP Security & Verification Scenarios', () => {
  beforeEach(() => {
    rows.length = 0;
    seq = 1;
  });

  it('stores only SHA-256 hashed OTP (never plaintext) and verifies valid OTP once', async () => {
    const { otp } = await issueOtp({ userId: 1, email: 'user@example.com', purpose: OtpPurpose.REGISTRATION });
    expect(otp).toMatch(/^\d{6}$/);
    expect(rows[0].otpHash).not.toBe(otp);
    expect(rows[0].otpHash.length).toBe(64);

    const res = await verifyOtp({ email: 'user@example.com', otp, purpose: OtpPurpose.REGISTRATION });
    expect(res.userId).toBe(1);
    expect(rows[0].isUsed).toBe(true);

    // Reused OTP must fail
    await expect(
      verifyOtp({ email: 'user@example.com', otp, purpose: OtpPurpose.REGISTRATION })
    ).rejects.toThrow(/No active verification code/);
  });

  it('rejects incorrect OTP and enforces max attempts lockout', async () => {
    await issueOtp({ userId: 2, email: 'lock@example.com', purpose: OtpPurpose.REGISTRATION });

    for (let i = 0; i < 4; i++) {
      await expect(
        verifyOtp({ email: 'lock@example.com', otp: '000000', purpose: OtpPurpose.REGISTRATION })
      ).rejects.toThrow(/Invalid verification code/);
    }

    // 5th invalid attempt invalidates the OTP
    await expect(
      verifyOtp({ email: 'lock@example.com', otp: '000000', purpose: OtpPurpose.REGISTRATION })
    ).rejects.toThrow(/0 attempt\(s\) remaining/);

    expect(rows[0].isUsed).toBe(true);
  });

  it('rejects expired OTP', async () => {
    const { otp } = await issueOtp({ userId: 3, email: 'exp@example.com', purpose: OtpPurpose.PASSWORD_RESET });
    rows[0].expiresAt = new Date(Date.now() - 1000);

    await expect(
      verifyOtp({ email: 'exp@example.com', otp, purpose: OtpPurpose.PASSWORD_RESET })
    ).rejects.toThrow(/expired/);
  });

  it('rejects OTP belonging to another account', async () => {
    const { otp } = await issueOtp({ userId: 4, email: 'alice@example.com', purpose: OtpPurpose.REGISTRATION });
    await expect(
      verifyOtp({ email: 'bob@example.com', otp, purpose: OtpPurpose.REGISTRATION })
    ).rejects.toThrow(/No active verification code/);
  });

  it('enforces resend cooldown and invalidates previous OTP when re-issued', async () => {
    const first = await issueOtp({ userId: 5, email: 'cool@example.com', purpose: OtpPurpose.REGISTRATION });

    // Immediate resend must be blocked by cooldown
    await expect(
      issueOtp({ userId: 5, email: 'cool@example.com', purpose: OtpPurpose.REGISTRATION })
    ).rejects.toThrow(/Please wait/);

    // Simulate cooldown elapsed
    rows[0].createdAt = new Date(Date.now() - 65 * 1000);
    const second = await issueOtp({ userId: 5, email: 'cool@example.com', purpose: OtpPurpose.REGISTRATION });
    expect(rows[0].isUsed).toBe(true);

    // Old OTP must no longer work
    await expect(
      verifyOtp({ email: 'cool@example.com', otp: first.otp, purpose: OtpPurpose.REGISTRATION })
    ).rejects.toThrow(/Invalid verification code/);

    // New OTP succeeds
    await expect(
      verifyOtp({ email: 'cool@example.com', otp: second.otp, purpose: OtpPurpose.REGISTRATION })
    ).resolves.toMatchObject({ userId: 5 });
  });
});
