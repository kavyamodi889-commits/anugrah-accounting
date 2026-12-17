import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import publicRoutes from './routes/public';
import enquiryRoutes from './routes/enquiries';
import documentRoutes from './routes/documents';
import consultationRoutes from './routes/consultations';
import notificationRoutes from './routes/notifications';
import userRoutes from './routes/user';
import adminRoutes from './routes/admin';
import openApiSpec from './docs/openapi.json';

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(
  cors({
    origin: env.CLIENT_URL.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'anugrah-accounting-api', version: '3.0.0' });
});

app.get('/api/docs.json', (_req, res) => {
  res.json(openApiSpec);
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(errorHandler);

if (require.main === module) {
  app.listen(env.PORT, () => {
    console.log(`Anugrah Accounting TypeScript API running on port ${env.PORT}`);
  });
}

export default app;
