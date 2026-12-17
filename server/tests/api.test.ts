import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/server';
import { generateSixDigitOtp, hashOtp } from '../src/services/otpService';

describe('OTP Security Utilities', () => {
  it('generates a 6-digit numeric OTP and hashes it deterministically with SHA-256', () => {
    const otp = generateSixDigitOtp();
    expect(otp).toMatch(/^\d{6}$/);
    const h1 = hashOtp(otp);
    const h2 = hashOtp(otp);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(otp);
    expect(h1.length).toBe(64);
  });
});

describe('API Health, Docs, Validation & Auth Guards', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.version).toBe('3.0.0');
  });

  it('GET /api/docs.json returns OpenAPI 3.0 spec', async () => {
    const res = await request(app).get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths).toBeDefined();
  });

  it('rejects invalid registration payload (missing terms, short password, bad email)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
      acceptTerms: false,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('rejects incomplete or empty OTP payloads on /api/auth/verify-email', async () => {
    const res = await request(app).post('/api/auth/verify-email').send({
      email: 'user@example.com',
      otp: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('rejects invalid contact form payloads with 400', async () => {
    const res = await request(app).post('/api/public/contact').send({
      name: 'X',
      email: 'bad',
      message: 'hi',
    });
    expect(res.status).toBe(400);
  });

  it('blocks unauthenticated access to all protected client & admin routes with 401', async () => {
    const endpoints = [
      '/api/auth/me',
      '/api/enquiries',
      '/api/documents',
      '/api/consultations',
      '/api/notifications',
      '/api/user/dashboard',
      '/api/admin/dashboard',
      '/api/admin/customers',
      '/api/admin/audit-logs',
      '/api/admin/email-logs',
    ];
    for (const ep of endpoints) {
      const res = await request(app).get(ep);
      expect(res.status).toBe(401);
    }
  });
});
