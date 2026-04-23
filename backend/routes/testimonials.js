const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { createRateLimit } = require('../middleware/rateLimit');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();
const testimonialsWriteLimit = createRateLimit({ windowMs: 60 * 1000, max: 12, keyPrefix: 'testimonials-write' });

// GET /api/testimonials — apenas aprovados
router.get('/', (req, res) => {
  const { phase } = req.query;
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  let query = `
    SELECT id, before_text, after_text, name_display, city, phase, is_anonymous, created_at
    FROM testimonials WHERE is_approved = 1
  `;
  const params = [];
  if (phase) { query += ' AND phase = ?'; params.push(phase); }
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  res.json({ testimonials: db.prepare(query).all(...params) });
});

// POST /api/testimonials — submissão (requer login)
router.post('/', requireAuth, testimonialsWriteLimit, (req, res) => {
  const { before_text, after_text, name_display, city, phase = 'Eternas', is_anonymous = false } = req.body;
  if (!before_text?.trim() || !after_text?.trim() || !name_display?.trim()) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' });
  }
  if (before_text.trim().length > 2000 || after_text.trim().length > 2000) {
    return res.status(400).json({ error: 'Texto muito longo (máximo 2000 caracteres por campo)' });
  }
  if (name_display.trim().length > 80) {
    return res.status(400).json({ error: 'Nome muito longo' });
  }
  if (city && String(city).trim().length > 80) {
    return res.status(400).json({ error: 'Cidade muito longa' });
  }
  const result = db.prepare(`
    INSERT INTO testimonials (user_id, before_text, after_text, name_display, city, phase, is_anonymous)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, before_text.trim(), after_text.trim(), name_display.trim(), city || null, phase, is_anonymous ? 1 : 0);
  res.status(201).json({ id: result.lastInsertRowid, message: 'Testemunho enviado! Aguardando aprovação.' });
});

// GET /api/testimonials/pending — admin: testemunhos pendentes
router.get('/pending', requireAdmin, (req, res) => {
  const pending = db.prepare(`
    SELECT t.*, u.name as submitter_name, u.email as submitter_email
    FROM testimonials t LEFT JOIN users u ON t.user_id = u.id
    WHERE t.is_approved = 0 ORDER BY t.created_at ASC
  `).all();
  res.json({ testimonials: pending });
});

// PUT /api/testimonials/:id/approve
router.put('/:id/approve', requireAdmin, (req, res) => {
  const testimonialId = Number(req.params.id);
  if (!Number.isInteger(testimonialId) || testimonialId <= 0) return res.status(400).json({ error: 'Testemunho inválido' });
  const exists = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(testimonialId);
  if (!exists) return res.status(404).json({ error: 'Testemunho não encontrado' });
  db.prepare('UPDATE testimonials SET is_approved = 1 WHERE id = ?').run(testimonialId);
  logAdminAction({
    adminId: req.user.id,
    action: 'testimonial_approve',
    targetType: 'testimonial',
    targetId: testimonialId,
  });
  res.json({ ok: true });
});

// DELETE /api/testimonials/:id
router.delete('/:id', requireAdmin, (req, res) => {
  const testimonialId = Number(req.params.id);
  if (!Number.isInteger(testimonialId) || testimonialId <= 0) return res.status(400).json({ error: 'Testemunho inválido' });
  const exists = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(testimonialId);
  if (!exists) return res.status(404).json({ error: 'Testemunho não encontrado' });
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(testimonialId);
  logAdminAction({
    adminId: req.user.id,
    action: 'testimonial_delete',
    targetType: 'testimonial',
    targetId: testimonialId,
  });
  res.json({ ok: true });
});

module.exports = router;
