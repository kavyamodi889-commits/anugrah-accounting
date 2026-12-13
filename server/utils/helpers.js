const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const pool = require('../db/pool');

async function verifyPasswordWithUpgrade(plain, storedHash, table, hashCol, id) {
  if (!storedHash) return false;

  if (storedHash.startsWith('$2y$') || storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$')) {
    const normalized = storedHash.startsWith('$2y$')
      ? '$2a$' + storedHash.slice(4)
      : storedHash;
    return bcrypt.compare(plain, normalized);
  }

  let matched = false;
  const md5 = crypto.createHash('md5').update(plain).digest('hex');
  if (md5 === storedHash || plain === storedHash) {
    matched = true;
  }

  if (matched) {
    const newHash = await bcrypt.hash(plain, 12);
    await pool.query(`UPDATE ${table} SET ${hashCol} = $1 WHERE id = $2`, [newHash, id]);
  }

  return matched;
}

async function logActivity(req, { userId = null, userEmail = null, adminId = null, action, entityType = null, entityId = null, description = null }) {
  try {
    const ip = req?.ip || req?.headers?.['x-forwarded-for'] || null;
    const ua = req?.headers?.['user-agent'] || null;
    await pool.query(
      `INSERT INTO activity_log (user_id, user_email, admin_id, action, entity_type, entity_id, description, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [userId, userEmail, adminId, action, entityType, entityId, description, ip, ua]
    );
  } catch (err) {
    console.error('logActivity error:', err.message);
  }
}

async function createAdminNotification({ title, message, type = 'info', actionUrl = null, userId = null }) {
  try {
    await pool.query(
      `INSERT INTO admin_notifications (title, message, type, action_url, user_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [title, message, type, actionUrl, userId]
    );
  } catch (err) {
    console.error('createAdminNotification error:', err.message);
  }
}

async function createUserNotification({ userId, title, message, type = 'info', actionUrl = null }) {
  if (!userId) return;
  try {
    await pool.query(
      `INSERT INTO user_notifications (user_id, title, message, type, action_url)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, title, message, type, actionUrl]
    );
  } catch (err) {
    console.error('createUserNotification error:', err.message);
  }
}

function getMailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendEmail({ to, subject, html, text }) {
  const transporter = getMailer();
  if (!transporter) {
    console.log(`[Email Simulated] To: ${to} | Subject: ${subject}`);
    return { simulated: true };
  }
  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
}

module.exports = {
  verifyPasswordWithUpgrade,
  logActivity,
  createAdminNotification,
  createUserNotification,
  sendEmail,
};
