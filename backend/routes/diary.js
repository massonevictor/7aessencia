const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { createRateLimit } = require('../middleware/rateLimit');

const router = express.Router();
const diaryWriteLimit = createRateLimit({ windowMs: 60 * 1000, max: 20, keyPrefix: 'diary-write' });

// GET /api/diary — entradas privadas do usuário logado
router.get('/', requireAuth, (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  const entries = db.prepare(
    'SELECT * FROM diary_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(req.user.id, limit, offset);
  res.json({ entries });
});

// GET /api/diary/public — entradas públicas (todas as usuárias)
router.get('/public', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  const entries = db.prepare(`
    SELECT d.id, d.content, d.phase, d.prompt, d.created_at,
           u.name as author_name, u.avatar as author_avatar
    FROM diary_entries d JOIN users u ON d.user_id = u.id
    WHERE d.is_public = 1
    ORDER BY d.created_at DESC LIMIT ? OFFSET ?
  `).all(limit, offset);
  res.json({ entries });
});

// POST /api/diary
router.post('/', requireAuth, diaryWriteLimit, (req, res) => {
  const { content, phase = 'Eternas', prompt, is_public = false } = req.body;
  if (!content?.trim()) return res.status(400).json({ error: 'Conteúdo não pode ser vazio' });
  if (content.trim().length > 4000) return res.status(400).json({ error: 'Entrada muito longa (máximo 4000 caracteres)' });
  if (prompt && String(prompt).length > 300) return res.status(400).json({ error: 'Prompt muito longo' });
  if (typeof phase !== 'string' || phase.length > 30) return res.status(400).json({ error: 'Fase inválida' });
  const result = db.prepare(
    'INSERT INTO diary_entries (user_id, content, phase, prompt, is_public) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, content.trim(), phase, prompt || null, is_public ? 1 : 0);
  const entry = db.prepare('SELECT * FROM diary_entries WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ entry });
});

// DELETE /api/diary/:id
router.delete('/:id', requireAuth, diaryWriteLimit, (req, res) => {
  const entryId = Number(req.params.id);
  if (!Number.isInteger(entryId) || entryId <= 0) return res.status(400).json({ error: 'Entrada inválida' });
  const entry = db.prepare('SELECT user_id FROM diary_entries WHERE id = ?').get(entryId);
  if (!entry) return res.status(404).json({ error: 'Entrada não encontrada' });
  if (entry.user_id !== req.user.id && req.user.tier !== 'admin') {
    return res.status(403).json({ error: 'Sem permissão' });
  }
  db.prepare('DELETE FROM diary_entries WHERE id = ?').run(entryId);
  res.json({ ok: true });
});

module.exports = router;
