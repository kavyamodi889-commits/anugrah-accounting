import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export class AppError extends Error {
  statusCode: number;
  code?: string;

  constructor(message: string, statusCode = 400, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (
    err instanceof Prisma.PrismaClientInitializationError ||
    (err instanceof Error &&
      (err.name === 'PrismaClientInitializationError' ||
        (err as { errorCode?: string }).errorCode === 'P1000'))
  ) {
    console.error('Prisma initialization error:', (err as Error).message);
    res.status(503).json({
      error: 'Database connection failed. Please check DATABASE_URL in server/.env and ensure PostgreSQL is running.',
      code: 'DB_CONNECTION_FAILED',
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        error: 'A record with this value already exists.',
        code: 'DUPLICATE_RECORD',
      });
      return;
    }
    if (err.code === 'P2021' || err.code === 'P2022') {
      console.error('Prisma schema mismatch:', err.message);
      res.status(503).json({
        error: 'Database tables are not initialized. Run "npx prisma db push && npm run prisma:seed" in server/.',
        code: 'DB_NOT_INITIALIZED',
      });
      return;
    }
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'An unexpected server error occurred. Please try again later.',
  });
}
