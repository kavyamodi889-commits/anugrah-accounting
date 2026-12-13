const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { requireAdminAuth } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const { logActivity, createUserNotification, sendEmail } = require('../utils/helpers');

const router = express.Router();
router.use(requireAdminAuth);

const SERVICE_TABLE_MAP = {
  accounting: { table: 'accounting_services', label: 'Accounting Service' },
  'income-tax': { table: 'income_tax_returns', label: 'Income Tax Return' },
  'gst-registration': { table: 'gst_registrations', label: 'GST Registration' },
  'gst-returns': { table: 'gst_returns', label: 'GST Return' },
  fssai: { table: 'fssai_licences', label: 'FSSAI Licence' },
  msme: { table: 'msme_registrations', label: 'MSME Registration' },
  cma: { table: 'cma_data', label: 'CMA Data' },
  'tax-planning': { table: 'tax_planning', label: 'Tax Planning' },
};

const ALLOWED_UPDATE_COLS = new Set([
  'status', 'assigned_to', 'notes', 'payment_status',
  'gstin', 'registration_date', 'arn_number', 'filing_date', 'tax_paid',
  'fssai_number', 'licence_issue_date', 'licence_expiry_date',
  'udyam_number', 'recommended_investments', 'strategies_suggested',
]);

// 1. Admin Dashboard Overview
router.get('/dashboard', async (_req, res) => {
  try {
    const queries = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS c FROM users'),
      pool.query('SELECT COUNT(*)::int AS c FROM accounting_services'),
      pool.query('SELECT COUNT(*)::int AS c FROM income_tax_returns'),
      pool.query('SELECT COUNT(*)::int AS c FROM gst_registrations'),
      pool.query('SELECT COUNT(*)::int AS c FROM gst_returns'),
      pool.query('SELECT COUNT(*)::int AS c FROM fssai_licences'),
      pool.query('SELECT COUNT(*)::int AS c FROM msme_registrations'),
      pool.query('SELECT COUNT(*)::int AS c FROM cma_data'),
      pool.query('SELECT COUNT(*)::int AS c FROM tax_planning'),
      pool.query("SELECT COUNT(*)::int AS c FROM contact_messages WHERE status = 'New'"),
      pool.query('SELECT COUNT(*)::int AS c FROM feedback'),
      pool.query('SELECT COUNT(*)::int AS c FROM admin_notifications WHERE is_read = FALSE'),
      pool.query(
        `SELECT a.*, u.name AS user_name, ad.full_name AS admin_name
         FROM activity_log a
         LEFT JOIN users u ON a.user_id = u.id
         LEFT JOIN admin_users ad ON a.admin_id = ad.id
         ORDER BY a.created_at DESC LIMIT 15`
      ),
    ]);

    const counts = {
      users: queries[0].rows[0].c,
      accounting: queries[1].rows[0].c,
      incomeTax: queries[2].rows[0].c,
      gstRegistration: queries[3].rows[0].c,
      gstReturns: queries[4].rows[0].c,
      fssai: queries[5].rows[0].c,
      msme: queries[6].rows[0].c,
      cma: queries[7].rows[0].c,
      taxPlanning: queries[8].rows[0].c,
      newMessages: queries[9].rows[0].c,
      feedback: queries[10].rows[0].c,
      unreadNotifications: queries[11].rows[0].c,
    };

    counts.totalApplications =
      counts.accounting +
      counts.incomeTax +
      counts.gstRegistration +
      counts.gstReturns +
      counts.fssai +
      counts.msme +
      counts.cma +
      counts.taxPlanning;

    res.json({ counts, recentActivity: queries[12].rows });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Failed to load admin dashboard' });
  }
});

// Staff list for assignment dropdowns
router.get('/staff', async (_req, res) => {
  try {
    const r = await pool.query('SELECT id, username, full_name, email, role FROM admin_users WHERE is_active = TRUE ORDER BY id');
    res.json({ staff: r.rows });
  } catch {
    res.status(500).json({ error: 'Failed to load staff list' });
  }
});

// 2. Users Management
router.get('/users', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = 'SELECT id, name, email, phone, company_name, gstin, is_active, created_at FROM users';
    const params = [];
    if (search) {
      sql += ' WHERE name ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1 OR company_name ILIKE $1';
      params.push(`%${search}%`);
    }
    sql += ' ORDER BY created_at DESC';
    const r = await pool.query(sql, params);
    res.json({ users: r.rows });
  } catch (err) {
    console.error('Admin users error:', err);
    res.status(500).json({ error: 'Failed to load users' });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  try {
    const isActive = Boolean(req.body.is_active);
    await pool.query('UPDATE users SET is_active = $1 WHERE id = $2', [isActive, req.params.id]);
    await logActivity(req, {
      adminId: req.admin.id,
      action: 'USER_STATUS_UPDATE',
      entityType: 'users',
      entityId: Number(req.params.id),
      description: `Set user #${req.params.id} active=${isActive}`,
    });
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

router.get('/users/export', async (_req, res) => {
  try {
    const r = await pool.query('SELECT id, name, email, phone, company_name, gstin, is_active, created_at FROM users ORDER BY id');
    const header = 'ID,Name,Email,Phone,Company,GSTIN,Active,Created At\n';
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = r.rows
      .map((u) => [u.id, u.name, u.email, u.phone, u.company_name, u.gstin, u.is_active, u.created_at].map(esc).join(','))
      .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
    res.send(header + rows);
  } catch {
    res.status(500).json({ error: 'Failed to export users' });
  }
});

router.post('/users/bulk-email', async (req, res) => {
  try {
    const { subject, message, recipient_ids } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }
    let r;
    if (Array.isArray(recipient_ids) && recipient_ids.length > 0) {
      r = await pool.query('SELECT id, name, email FROM users WHERE id = ANY($1::int[])', [recipient_ids]);
    } else {
      r = await pool.query('SELECT id, name, email FROM users WHERE is_active = TRUE');
    }

    for (const u of r.rows) {
      const personalized = message.replace(/\{name\}/g, u.name);
      await sendEmail({ to: u.email, subject, text: personalized, html: personalized.replace(/\n/g, '<br>') });
    }

    await pool.query(
      'INSERT INTO bulk_emails (subject, message, recipient_type, recipient_count, sent_by) VALUES ($1, $2, $3, $4, $5)',
      [subject, message, recipient_ids?.length ? 'selected' : 'all_users', r.rows.length, req.admin.id]
    );

    res.json({ message: `Bulk email processed for ${r.rows.length} recipient(s)` });
  } catch (err) {
    console.error('Bulk email error:', err);
    res.status(500).json({ error: 'Failed to send bulk email' });
  }
});

// 3. Generic Service Applications CRUD (all 8 service tables)
router.get('/services/:type', async (req, res) => {
  const cfg = SERVICE_TABLE_MAP[req.params.type];
  if (!cfg) return res.status(404).json({ error: 'Unknown service type' });

  try {
    const r = await pool.query(
      `SELECT t.*,
              u.name AS registered_user_name,
              u.email AS registered_user_email,
              u.phone AS registered_user_phone,
              ad.full_name AS assigned_admin_name
       FROM ${cfg.table} t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN admin_users ad ON t.assigned_to = ad.id
       ORDER BY t.created_at DESC`
    );
    res.json({ items: r.rows });
  } catch (err) {
    console.error(`Admin list ${req.params.type} error:`, err);
    res.status(500).json({ error: `Failed to load ${cfg.label} records` });
  }
});

router.patch('/services/:type/:id', async (req, res) => {
  const cfg = SERVICE_TABLE_MAP[req.params.type];
  if (!cfg) return res.status(404).json({ error: 'Unknown service type' });

  try {
    const entries = Object.entries(req.body).filter(([k]) => ALLOWED_UPDATE_COLS.has(k));
    if (entries.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const sets = entries.map(([k], idx) => `${k} = $${idx + 1}`);
    const values = entries.map(([, v]) => (v === '' ? null : v));
    values.push(req.params.id);

    const updated = await pool.query(
      `UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`,
      values
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found' });
    }

    const row = updated.rows[0];
    if (req.body.status && row.user_id) {
      await createUserNotification({
        userId: row.user_id,
        title: `${cfg.label} Status Updated`,
        message: `Your ${cfg.label} application (#${row.id}) status is now: ${req.body.status}.`,
        type: 'status_update',
      });
    }

    await pool.query(
      'INSERT INTO service_activity_log (service_id, service_type, admin_id, action, description) VALUES ($1, $2, $3, $4, $5)',
      [row.id, req.params.type, req.admin.id, 'status_update', `Updated ${cfg.label} #${row.id}`]
    );

    res.json({ item: row, message: 'Updated successfully' });
  } catch (err) {
    console.error(`Admin update ${req.params.type} error:`, err);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

router.delete('/services/:type/:id', async (req, res) => {
  const cfg = SERVICE_TABLE_MAP[req.params.type];
  if (!cfg) return res.status(404).json({ error: 'Unknown service type' });

  try {
    await pool.query(`DELETE FROM ${cfg.table} WHERE id = $1`, [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

// 4. Documents Management
router.get('/documents', async (_req, res) => {
  try {
    const [docs, categories] = await Promise.all([
      pool.query(
        `SELECT d.*, u.name AS user_name, u.email AS user_email
         FROM documents d
         LEFT JOIN users u ON d.user_id = u.id
         WHERE d.status != 'Deleted'
         ORDER BY d.created_at DESC`
      ),
      pool.query('SELECT * FROM document_categories WHERE is_active = TRUE ORDER BY id'),
    ]);
    res.json({ documents: docs.rows, categories: categories.rows });
  } catch (err) {
    console.error('Admin documents error:', err);
    res.status(500).json({ error: 'Failed to load documents' });
  }
});

router.post(
  '/documents',
  (req, _res, next) => {
    req.uploadFolder = 'client_documents';
    next();
  },
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file || !req.body.user_id || !req.body.document_type) {
        return res.status(400).json({ error: 'User, document type, and file are required' });
      }
      const ext = req.file.originalname.split('.').pop();
      const filePath = `/uploads/client_documents/${req.file.filename}`;

      const r = await pool.query(
        `INSERT INTO documents
         (user_id, service_type, document_type, file_name, file_path, file_size, file_extension, uploaded_by, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [
          Number(req.body.user_id),
          req.body.service_type || null,
          req.body.document_type,
          req.file.originalname,
          filePath,
          req.file.size,
          ext,
          req.admin.id,
          req.body.description || null,
        ]
      );

      await createUserNotification({
        userId: Number(req.body.user_id),
        title: 'New Document Uploaded',
        message: `Admin uploaded ${req.body.document_type}: ${req.file.originalname}`,
        type: 'document',
      });

      res.status(201).json({ document: r.rows[0] });
    } catch (err) {
      console.error('Upload document error:', err);
      res.status(500).json({ error: 'Failed to upload document' });
    }
  }
);

router.patch('/documents/:id/verify', async (req, res) => {
  try {
    const verified = Boolean(req.body.verified);
    await pool.query(
      'UPDATE documents SET verified = $1, verified_by = $2, verified_at = CURRENT_TIMESTAMP WHERE id = $3',
      [verified, req.admin.id, req.params.id]
    );
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to verify document' });
  }
});

router.delete('/documents/:id', async (req, res) => {
  try {
    await pool.query("UPDATE documents SET status = 'Deleted' WHERE id = $1", [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// 5. Contact Messages
router.get('/messages', async (_req, res) => {
  try {
    const r = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ messages: r.rows });
  } catch {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

router.patch('/messages/:id', async (req, res) => {
  try {
    const { status, priority, admin_notes } = req.body;
    await pool.query(
      `UPDATE contact_messages
       SET status = COALESCE($1, status),
           priority = COALESCE($2, priority),
           admin_notes = COALESCE($3, admin_notes),
           assigned_to = $4
       WHERE id = $5`,
      [status || null, priority || null, admin_notes ?? null, req.admin.id, req.params.id]
    );
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to update message' });
  }
});

router.delete('/messages/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM contact_messages WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// 6. Feedback Management
router.get('/feedback', async (_req, res) => {
  try {
    const r = await pool.query(
      `SELECT f.*, u.name AS user_name, u.email AS user_email
       FROM feedback f
       LEFT JOIN users u ON f.user_id = u.id
       ORDER BY f.created_at DESC`
    );
    res.json({ feedbacks: r.rows });
  } catch {
    res.status(500).json({ error: 'Failed to load feedback' });
  }
});

router.patch('/feedback/:id', async (req, res) => {
  try {
    const { is_published, admin_response } = req.body;
    await pool.query(
      `UPDATE feedback
       SET is_published = COALESCE($1, is_published),
           admin_response = COALESCE($2, admin_response),
           responded_by = $3,
           responded_at = CASE WHEN $2 IS NOT NULL THEN CURRENT_TIMESTAMP ELSE responded_at END
       WHERE id = $4`,
      [is_published ?? null, admin_response ?? null, req.admin.id, req.params.id]
    );
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to update feedback' });
  }
});

router.delete('/feedback/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM feedback WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});

// 7. Admin Notifications
router.get('/notifications', async (_req, res) => {
  try {
    const r = await pool.query('SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 50');
    res.json({ notifications: r.rows });
  } catch {
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

router.patch('/notifications/:id/read', async (req, res) => {
  try {
    await pool.query('UPDATE admin_notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to mark notification read' });
  }
});

router.post('/notifications/mark-all-read', async (_req, res) => {
  try {
    await pool.query('UPDATE admin_notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE is_read = FALSE');
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Failed to mark all notifications read' });
  }
});

// 8. Admin Settings & Password
router.get('/settings', async (_req, res) => {
  try {
    const r = await pool.query('SELECT key, value FROM app_settings');
    const settings = {};
    for (const row of r.rows) settings[row.key] = row.value;
    res.json({ settings });
  } catch {
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const entries = Object.entries(req.body.settings || {});
    for (const [key, value] of entries) {
      await pool.query(
        `INSERT INTO app_settings (key, value) VALUES ($1, $2)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
        [key, String(value ?? '')]
      );
    }
    res.json({ message: 'Settings saved successfully' });
  } catch {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

router.post('/change-password', async (req, res) => {
  try {
    const { new_password } = req.body;
    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    const hashed = await bcrypt.hash(new_password, 12);
    await pool.query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [hashed, req.admin.id]);
    res.json({ message: 'Admin password updated successfully' });
  } catch {
    res.status(500).json({ error: 'Failed to update admin password' });
  }
});

module.exports = router;
