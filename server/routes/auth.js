const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { signToken, requireUserAuth, requireAdminAuth, optionalAuth } = require('../middleware/auth');
const { verifyPasswordWithUpgrade, logActivity, sendEmail } = require('../utils/helpers');

const router = express.Router();

// Unified login (checks admin_users by email first, then users by email)
router.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password' });
    }

    // Check admin_users first
    const adminRes = await pool.query(
      'SELECT id, username, full_name, email, role, password_hash, is_active FROM admin_users WHERE (email = $1 OR username = $1) AND is_active = TRUE',
      [email]
    );

    if (adminRes.rows.length === 1) {
      const admin = adminRes.rows[0];
      const valid = await verifyPasswordWithUpgrade(
        password,
        admin.password_hash,
        'admin_users',
        'password_hash',
        admin.id
      );
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      await pool.query('UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [admin.id]);
      await logActivity(req, { adminId: admin.id, action: 'LOGIN', description: 'Admin logged in' });

      const token = signToken({
        type: 'admin',
        id: admin.id,
        username: admin.username,
        name: admin.full_name,
        email: admin.email,
        role: admin.role,
      });

      return res.json({
        token,
        accountType: 'admin',
        user: {
          id: admin.id,
          username: admin.username,
          name: admin.full_name,
          email: admin.email,
          role: admin.role,
        },
      });
    }

    // Check users table
    const userRes = await pool.query(
      'SELECT id, name, email, phone, company_name, gstin, password, is_active FROM users WHERE email = $1',
      [email]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = userRes.rows[0];
    if (user.is_active === false) {
      return res.status(403).json({ error: 'Your account is deactivated. Please contact support.' });
    }

    const valid = await verifyPasswordWithUpgrade(password, user.password, 'users', 'password', user.id);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await logActivity(req, { userId: user.id, userEmail: user.email, action: 'USER_LOGIN', description: 'User logged in' });

    const token = signToken({
      type: 'user',
      id: user.id,
      name: user.name,
      email: user.email,
    });

    return res.json({
      token,
      accountType: 'user',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        company_name: user.company_name,
        gstin: user.gstin,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Explicit Admin login
router.post('/admin/login', async (req, res) => {
  try {
    const identifier = (req.body.username || req.body.email || '').trim();
    const password = req.body.password || '';

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Username/email and password are required' });
    }

    const result = await pool.query(
      'SELECT id, username, full_name, email, role, password_hash, is_active FROM admin_users WHERE (username = $1 OR email = $1) AND is_active = TRUE',
      [identifier]
    );

    if (result.rows.length !== 1) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];
    const valid = await verifyPasswordWithUpgrade(
      password,
      admin.password_hash,
      'admin_users',
      'password_hash',
      admin.id
    );

    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await pool.query('UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = $1', [admin.id]);
    await logActivity(req, { adminId: admin.id, action: 'LOGIN', description: 'Admin logged in successfully' });

    const token = signToken({
      type: 'admin',
      id: admin.id,
      username: admin.username,
      name: admin.full_name,
      email: admin.email,
      role: admin.role,
    });

    res.json({
      token,
      accountType: 'admin',
      user: {
        id: admin.id,
        username: admin.username,
        name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Server error during admin login' });
  }
});

// User registration
router.post('/register', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const phone = (req.body.phone || '').trim();
    const companyName = (req.body.company_name || '').trim() || null;
    const gstin = (req.body.gstin || '').trim() || null;
    const password = req.body.password || '';

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: 'Name, email, phone, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const inserted = await pool.query(
      `INSERT INTO users (name, email, phone, company_name, gstin, password)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, phone, company_name, gstin`,
      [name, email, phone, companyName, gstin, hashed]
    );

    const user = inserted.rows[0];
    await logActivity(req, { userId: user.id, userEmail: user.email, action: 'USER_REGISTER', description: 'New user registered' });

    const token = signToken({
      type: 'user',
      id: user.id,
      name: user.name,
      email: user.email,
    });

    res.status(201).json({ token, accountType: 'user', user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Forgot password: Request OTP
router.post('/forgot-password/request-otp', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const userRes = await pool.query('SELECT id, name, email, phone FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'No account found with this email address' });
    }

    const user = userRes.rows[0];
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      `INSERT INTO otp_verifications (user_id, phone, email, otp, otp_type, expires_at)
       VALUES ($1, $2, $3, $4, 'password_reset', $5)`,
      [user.id, user.phone || '0000000000', user.email, otp, expiresAt]
    );

    await sendEmail({
      to: user.email,
      subject: 'Password Reset OTP - Anugrah Accounting',
      text: `Hello ${user.name},\n\nYour OTP for password reset is: ${otp}\nThis OTP expires in 15 minutes.`,
      html: `<p>Hello <strong>${user.name}</strong>,</p><p>Your OTP for password reset is: <strong style="font-size:20px">${otp}</strong></p><p>This OTP expires in 15 minutes.</p>`,
    });

    const responsePayload = { message: 'OTP sent to your registered email address' };
    if (process.env.NODE_ENV !== 'production') {
      responsePayload.devOtp = otp;
    }
    res.json(responsePayload);
  } catch (err) {
    console.error('Request OTP error:', err);
    res.status(500).json({ error: 'Failed to generate OTP' });
  }
});

// Forgot password: Verify OTP & Reset
router.post('/forgot-password/reset', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const otp = (req.body.otp || '').trim();
    const newPassword = req.body.new_password || '';

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP, and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const otpRes = await pool.query(
      `SELECT id, user_id FROM otp_verifications
       WHERE email = $1 AND otp = $2 AND otp_type = 'password_reset'
         AND is_verified = FALSE AND expires_at > CURRENT_TIMESTAMP
       ORDER BY created_at DESC LIMIT 1`,
      [email, otp]
    );

    if (otpRes.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    const record = otpRes.rows[0];
    const hashed = await bcrypt.hash(newPassword, 12);

    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, record.user_id]);
    await pool.query('UPDATE otp_verifications SET is_verified = TRUE, verified_at = CURRENT_TIMESTAMP WHERE id = $1', [record.id]);

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Current authenticated user/admin
router.get('/me', optionalAuth, async (req, res) => {
  if (req.admin) {
    const r = await pool.query(
      'SELECT id, username, full_name AS name, email, phone, role FROM admin_users WHERE id = $1',
      [req.admin.id]
    );
    return res.json({ accountType: 'admin', user: r.rows[0] || null });
  }
  if (req.user) {
    const r = await pool.query(
      'SELECT id, name, email, phone, company_name, gstin, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    return res.json({ accountType: 'user', user: r.rows[0] || null });
  }
  return res.json({ accountType: null, user: null });
});

// Logout logging
router.post('/logout', optionalAuth, async (req, res) => {
  if (req.admin) {
    await logActivity(req, { adminId: req.admin.id, action: 'LOGOUT', description: 'Admin logged out' });
  } else if (req.user) {
    await logActivity(req, { userId: req.user.id, action: 'USER_LOGOUT', description: 'User logged out' });
  }
  res.json({ message: 'Logged out' });
});

module.exports = router;
