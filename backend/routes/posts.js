const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { createRateLimit } = require('../middleware/rateLimit');

const router = express.Router();
const postsWriteLimit = createRateLimit({ windowMs: 60 * 1000, max: 30, keyPrefix: 'posts-write' });

// GET /api/posts?phase=&limit=&offset=
router.get('/', (req, res) => {
  const { phase, limit = 30, offset = 0 } = req.query;
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 100);
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const userId = req.headers.authorization
    ? (() => { try { return require('jsonwebtoken').verify(req.headers.authorization.slice(7), require('../config').JWT_SECRET).id; } catch { return null; } })()
    : null;

  let query = `
    SELECT p.id, p.content, p.phase, p.is_anonymous, p.likes, p.created_at,
           CASE WHEN p.is_anonymous = 1 THEN 'Anônima' ELSE u.name END as author_name,
           CASE WHEN p.is_anonymous = 1 THEN '🌸' ELSE u.avatar END as author_avatar,
           ${userId ? '(SELECT COUNT(*) FROM post_likes WHERE user_id = ? AND post_id = p.id) as liked_by_me' : '0 as liked_by_me'}
    FROM posts p LEFT JOIN users u ON p.user_id = u.id
  `;
  const params = [];
  if (userId) params.push(userId);
  if (phase) { query += ' WHERE p.phase = ?'; params.push(phase); }
  query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(safeLimit, safeOffset);

  res.json({ posts: db.prepare(query).all(...params) });
});

// POST /api/posts
router.post('/', requireAuth, postsWriteLimit, (req, res) => {
  const { content, phase = 'Eternas', is_anonymous = false } = req.body;
  if (!content?.trim()) return res.status(400).json({ error: 'Conteúdo não pode ser vazio' });
  if (content.trim().length > 1200) return res.status(400).json({ error: 'Post muito longo (máximo 1200 caracteres)' });
  if (typeof phase !== 'string' || phase.length > 30) return res.status(400).json({ error: 'Fase inválida' });
  const result = db.prepare(
    'INSERT INTO posts (user_id, content, phase, is_anonymous) VALUES (?, ?, ?, ?)'
  ).run(req.user.id, content.trim(), phase, is_anonymous ? 1 : 0);
  const post = db.prepare(`
    SELECT p.id, p.content, p.phase, p.is_anonymous, p.likes, p.created_at,
           CASE WHEN p.is_anonymous = 1 THEN 'Anônima' ELSE u.name END as author_name,
           CASE WHEN p.is_anonymous = 1 THEN '🌸' ELSE u.avatar END as author_avatar,
           0 as liked_by_me
    FROM posts p LEFT JOIN users u ON p.user_id = u.id WHERE p.id = ?
  `).get(result.lastInsertRowid);
  res.status(201).json({ post });
});

// POST /api/posts/:id/like
router.post('/:id/like', requireAuth, postsWriteLimit, (req, res) => {
  const postId = Number(req.params.id);
  const userId = req.user.id;
  if (!Number.isInteger(postId) || postId <= 0) return res.status(400).json({ error: 'Post inválido' });
  const exists = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!exists) return res.status(404).json({ error: 'Post não encontrado' });
  const existing = db.prepare('SELECT 1 FROM post_likes WHERE user_id = ? AND post_id = ?').get(userId, postId);
  if (existing) {
    db.prepare('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?').run(userId, postId);
    db.prepare('UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?').run(postId);
    return res.json({ liked: false });
  }
  db.prepare('INSERT INTO post_likes (user_id, post_id) VALUES (?, ?)').run(userId, postId);
  db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(postId);
  res.json({ liked: true });
});

// DELETE /api/posts/:id (autor ou admin)
router.delete('/:id', requireAuth, postsWriteLimit, (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) return res.status(400).json({ error: 'Post inválido' });
  const post = db.prepare('SELECT user_id FROM posts WHERE id = ?').get(postId);
  if (!post) return res.status(404).json({ error: 'Post não encontrado' });
  if (post.user_id !== req.user.id && req.user.tier !== 'admin') {
    return res.status(403).json({ error: 'Sem permissão' });
  }
  db.prepare('DELETE FROM posts WHERE id = ?').run(postId);
  res.json({ ok: true });
});

module.exports = router;
