const express = require('express');
const pool = require('../db/pool');
const { optionalAuth, requireUserAuth } = require('../middleware/auth');
const { logActivity, createAdminNotification } = require('../utils/helpers');

const router = express.Router();

// Get published testimonials/feedback
router.get('/feedback', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT f.id, f.service_used, f.rating, f.feedback_text, f.admin_response, f.created_at, u.name AS user_name
       FROM feedback f
       LEFT JOIN users u ON f.user_id = u.id
       WHERE f.is_published = TRUE
       ORDER BY f.created_at DESC
       LIMIT 12`
    );
    res.json({ feedbacks: result.rows });
  } catch (err) {
    console.error('Public feedback error:', err);
    res.status(500).json({ error: 'Failed to load testimonials' });
  }
});

// Submit contact message
router.post('/contact', optionalAuth, async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const phone = (req.body.phone || '').trim() || null;
    const subject = (req.body.subject || '').trim() || null;
    const serviceInterest = (req.body.service_interest || req.body.service || '').trim() || null;
    const message = (req.body.message || '').trim();
    const userId = req.user ? req.user.id : null;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    const result = await pool.query(
      `INSERT INTO contact_messages (user_id, name, email, phone, subject, service_interest, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [userId, name, email, phone, subject, serviceInterest, message]
    );

    await logActivity(req, {
      userId,
      userEmail: email,
      action: 'Contact Message Sent',
      entityType: 'contact_messages',
      entityId: result.rows[0].id,
      description: `Sent contact message for ${serviceInterest || 'General Inquiry'}`,
    });

    await createAdminNotification({
      title: 'New Contact Message',
      message: `${name} (${email}) sent a message regarding ${serviceInterest || 'General Inquiry'}.`,
      type: 'info',
      actionUrl: '/admin/messages',
      userId,
    });

    res.status(201).json({ message: 'Thank you! Your message has been sent successfully.' });
  } catch (err) {
    console.error('Contact submit error:', err);
    res.status(500).json({ error: 'Failed to submit contact message' });
  }
});

// Submit feedback (authenticated user or public)
router.post('/feedback', requireUserAuth, async (req, res) => {
  try {
    const serviceUsed = (req.body.service_used || '').trim();
    const rating = Number(req.body.rating);
    const feedbackText = (req.body.feedback_text || '').trim();

    if (!serviceUsed || !rating || rating < 1 || rating > 5 || !feedbackText) {
      return res.status(400).json({ error: 'Service, rating (1-5), and feedback text are required' });
    }

    const result = await pool.query(
      `INSERT INTO feedback (user_id, service_used, rating, feedback_text, is_published)
       VALUES ($1, $2, $3, $4, FALSE)
       RETURNING id`,
      [req.user.id, serviceUsed, rating, feedbackText]
    );

    await logActivity(req, {
      userId: req.user.id,
      action: 'Feedback Submitted',
      entityType: 'feedback',
      entityId: result.rows[0].id,
      description: `Submitted feedback for ${serviceUsed} with rating ${rating}`,
    });

    await createAdminNotification({
      title: 'New Client Feedback',
      message: `${req.user.name} rated ${serviceUsed} ${rating}/5 stars.`,
      type: 'success',
      actionUrl: '/admin/feedback',
      userId: req.user.id,
    });

    res.status(201).json({ message: 'Thank you for your valuable feedback!' });
  } catch (err) {
    console.error('Feedback submit error:', err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

module.exports = router;
