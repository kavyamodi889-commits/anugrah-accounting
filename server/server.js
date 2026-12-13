const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const initDatabase = require('./db/init');
const { uploadsRoot } = require('./utils/upload');
const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const serviceRoutes = require('./routes/services');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploaded files
app.use('/uploads', express.static(uploadsRoot));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'anugrah-accounting-api' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

async function start() {
  try {
    await initDatabase();
  } catch (err) {
    console.warn('Database init skipped or failed on startup:', err.message);
  }
  app.listen(PORT, () => {
    console.log(`Anugrah Accounting server running on port ${PORT}`);
  });
}

start();
