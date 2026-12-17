import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AppError } from './errorHandler';

export const SESSION_COOKIE_NAME = 'anugrah_session';

export interface AuthUserPayload {
  id: number;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  sessionId: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUserPayload;
    }
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createUserSession(
  req: Request,
  res: Response,
  user: { id: number; email: string; name: string; role: string }
): Promise<string> {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const rawId = crypto.randomUUID();
  const token = jwt.sign(
    { sub: user.id, sid: rawId, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  await prisma.session.create({
    data: {
      id: rawId,
      userId: user.id,
      tokenHash: hashToken(token),
      ipAddress: req.ip || null,
      userAgent: req.headers['user-agent'] || null,
      expiresAt,
    },
  });

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });

  return token;
}

function getTokenFromRequest(req: Request): string | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (cookieToken) return cookieToken;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7);
  }
  return null;
}

async function resolveAuthUser(token: string): Promise<AuthUserPayload | null> {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as unknown as { sub: number; sid: string };
    const session = await prisma.session.findUnique({
      where: { id: decoded.sid },
      include: {
        user: {
          include: {
            role: {
              include: {
                permissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt < new Date() ||
      session.tokenHash !== hashToken(token) ||
      session.user.status !== 'ACTIVE'
    ) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role.name,
      permissions: session.user.role.permissions.map((rp) => rp.permission.code),
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = getTokenFromRequest(req);
  if (!token) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  const user = await resolveAuthUser(token);
  if (!user) {
    return next(new AppError('Invalid or expired session', 401, 'SESSION_EXPIRED'));
  }
  req.authUser = user;
  next();
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = getTokenFromRequest(req);
  if (token) {
    const user = await resolveAuthUser(token);
    if (user) req.authUser = user;
  }
  next();
}

export function requireStaffOrAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.authUser) {
    return next(new AppError('Authentication required', 401));
  }
  if (!['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.authUser.role)) {
    return next(new AppError('Administrative access required', 403, 'FORBIDDEN'));
  }
  next();
}

export function requirePermission(code: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      return next(new AppError('Authentication required', 401));
    }
    if (req.authUser.role === 'SUPER_ADMIN' || req.authUser.permissions.includes(code)) {
      return next();
    }
    return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
  };
}
