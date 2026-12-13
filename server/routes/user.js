const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { requireUserAuth } = require('../middleware/auth');

const router = express.Router();

// Get full user dashboard overview & applications across all 8 services
router.get('/dashboard', requireUserAuth, async (req, res) => {
  try {
    const uid = req.user.id;

    const [
      acc, itr, gstReg, gstRet, fssai, msme, cma, taxPlan, docs, notifs,
    ] = await Promise.all([
      pool.query('SELECT *, \'Accounting Service\' AS service_label FROM accounting_services WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'Income Tax Return\' AS service_label FROM income_tax_returns WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'GST Registration\' AS service_label FROM gst_registrations WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'GST Return\' AS service_label FROM gst_returns WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'FSSAI Licence\' AS service_label FROM fssai_licences WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'MSME Registration\' AS service_label FROM msme_registrations WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'CMA Data\' AS service_label FROM cma_data WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query('SELECT *, \'Tax Planning\' AS service_label FROM tax_planning WHERE user_id = $1 ORDER BY created_at DESC', [uid]),
      pool.query("SELECT * FROM documents WHERE user_id = $1 AND status = 'Active' ORDER BY created_at DESC", [uid]),
      pool.query('SELECT * FROM user_notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20', [uid]),
    ]);

    const applications = [
      ...acc.rows.map((r) => ({ ...r, category: 'accounting', title: r.service_type })),
      ...itr.rows.map((r) => ({ ...r, category: 'income_tax', title: `ITR (${r.assessment_year}) - ${r.pan_number}` })),
      ...gstReg.rows.map((r) => ({ ...r, category: 'gst_reg', title: `GST Reg - ${r.business_name}` })),
      ...gstRet.rows.map((r) => ({ ...r, category: 'gst_returns', title: `${r.return_type} (${r.gstin})` })),
      ...fssai.rows.map((r) => ({ ...r, category: 'fssai', title: `FSSAI - ${r.business_name}` })),
      ...msme.rows.map((r) => ({ ...r, category: 'msme', title: `MSME - ${r.business_name}` })),
      ...cma.rows.map((r) => ({ ...r, category: 'cma', title: `CMA Data - ${r.business_name}` })),
      ...taxPlan.rows.map((r) => ({ ...r, category: 'tax_planning', title: `Tax Planning (FY ${r.financial_year})` })),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const stats = {
      total: applications.length,
      pending: applications.filter((a) => a.status === 'Pending').length,
      inProgress: applications.filter((a) => a.status === 'In Progress').length,
      completed: applications.filter((a) => a.status === 'Completed' || a.status === 'Approved').length,
      documents: docs.rows.length,
      unreadNotifications: notifs.rows.filter((n) => !n.is_read).length,
    };

    res.json({
      stats,
      applications,
      documents: docs.rows,
      notifications: notifs.rows,
    });
  } catch (err) {
    console.error('User dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

// Mark notification read
router.patch('/notifications/:id/read', requireUserAuth, async (req, res) => {
  try {
    await pool.query(
      'UPDATE user_notifications SET is_read = TRUE, read_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Update user profile
router.put('/profile', requireUserAuth, async (req, res) => {
  try {
    const { name, phone, company_name, gstin, new_password } = req.body;
    await pool.query(
      'UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone), company_name = $3, gstin = $4 WHERE id = $5',
      [name?.trim() || null, phone?.trim() || null, company_name?.trim() || null, gstin?.trim() || null, req.user.id]
    );

    if (new_password && new_password.length >= 6) {
      const hashed = await bcrypt.hash(new_password, 12);
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, req.user.id]);
    }

    const updated = await pool.query(
      'SELECT id, name, email, phone, company_name, gstin FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json({ user: updated.rows[0], message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
