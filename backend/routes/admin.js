const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireAdmin } = require('../middleware/auth');
const { createRateLimit } = require('../middleware/rateLimit');
const { logAdminAction } = require('../utils/audit');

const router = express.Router();
router.use(requireAdmin);
router.use(createRateLimit({ windowMs: 60 * 1000, max: 200, keyPrefix: 'admin' }));

const ALLOWED_TIERS = new Set(['free', 'member', 'admin']);
const ALLOWED_CONTENT_TYPES = new Set(['audio', 'text', 'workshop', 'exercise', 'video']);

// GET /api/admin/members — lista todos os usuários
router.get('/members', (req, res) => {
  const { search, tier } = req.query;
  const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 500);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  let query = 'SELECT id, name, email, tier, avatar, phase, joined_at, last_login, notes FROM users';
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (tier) {
    if (!ALLOWED_TIERS.has(tier)) return res.status(400).json({ error: 'Tier inválido' });
    conditions.push("tier = ?");
    params.push(tier);
  }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY joined_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const members = db.prepare(query).all(...params);
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(tier = 'free') as free,
      SUM(tier = 'member') as member,
      SUM(tier = 'admin') as admin,
      SUM(upgrade_requested_at IS NOT NULL AND tier = 'free') as pending_upgrades
    FROM users
  `).get();

  res.json({ members, stats });
});

// GET /api/admin/members/:id
router.get('/members/:id', (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) return res.status(400).json({ error: 'Usuária inválida' });
  const user = db.prepare(
    'SELECT id, name, email, tier, avatar, phase, joined_at, last_login, notes FROM users WHERE id = ?'
  ).get(userId);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  res.json({ user });
});

// POST /api/admin/members — criar membro manualmente
router.post('/members', (req, res) => {
  const { name, email, password = 'essencia123', tier = 'free', avatar = '🌸', notes } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Nome e e-mail são obrigatórios' });
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    return res.status(400).json({ error: 'Nome inválido' });
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }
  if (!ALLOWED_TIERS.has(tier)) {
    return res.status(400).json({ error: 'Tier inválido' });
  }
  if (String(password).length < 6 || String(password).length > 120) {
    return res.status(400).json({ error: 'Senha inválida' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'E-mail já cadastrado' });

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password, tier, avatar, notes) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name.trim(), email.toLowerCase(), hash, tier, String(avatar || '🌸').slice(0, 8), String(notes || '').slice(0, 1000) || null);

  const user = db.prepare(
    'SELECT id, name, email, tier, avatar, phase, joined_at, last_login, notes FROM users WHERE id = ?'
  ).get(result.lastInsertRowid);
  logAdminAction({
    adminId: req.user.id,
    action: 'member_create',
    targetType: 'user',
    targetId: result.lastInsertRowid,
    meta: { tier: user.tier },
  });
  res.status(201).json({ user });
});

// PUT /api/admin/members/:id — atualizar membro
router.put('/members/:id', (req, res) => {
  const { name, email, tier, avatar, phase, notes, password } = req.body;
  const targetUserId = Number(req.params.id);
  if (!Number.isInteger(targetUserId) || targetUserId <= 0) return res.status(400).json({ error: 'Usuária inválida' });
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUserId);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });

  const updates = [];
  const params = [];

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) return res.status(400).json({ error: 'Nome inválido' });
    updates.push('name = ?'); params.push(name.trim());
  }
  if (email !== undefined) {
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'E-mail inválido' });
    updates.push('email = ?'); params.push(email.toLowerCase());
  }
  if (tier !== undefined) {
    if (!ALLOWED_TIERS.has(tier)) return res.status(400).json({ error: 'Tier inválido' });
    updates.push('tier = ?'); params.push(tier);
  }
  if (avatar !== undefined) { updates.push('avatar = ?'); params.push(String(avatar).slice(0, 8)); }
  if (phase !== undefined) {
    const parsedPhase = Number(phase);
    if (!Number.isInteger(parsedPhase) || parsedPhase < 1 || parsedPhase > 5) return res.status(400).json({ error: 'Fase inválida' });
    updates.push('phase = ?'); params.push(parsedPhase);
  }
  if (notes !== undefined) { updates.push('notes = ?'); params.push(String(notes).slice(0, 1000)); }
  if (password) {
    if (String(password).length < 6 || String(password).length > 120) return res.status(400).json({ error: 'Senha inválida' });
    updates.push('password = ?'); params.push(bcrypt.hashSync(password, 10));
  }

  if (!updates.length) return res.status(400).json({ error: 'Nenhum campo para atualizar' });

  params.push(targetUserId);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare(
    'SELECT id, name, email, tier, avatar, phase, joined_at, last_login, notes FROM users WHERE id = ?'
  ).get(targetUserId);
  logAdminAction({
    adminId: req.user.id,
    action: 'member_update',
    targetType: 'user',
    targetId: targetUserId,
    meta: { fields: Object.keys(req.body || {}) },
  });
  res.json({ user: updated });
});

// DELETE /api/admin/members/:id
router.delete('/members/:id', (req, res) => {
  const targetUserId = Number(req.params.id);
  if (!Number.isInteger(targetUserId) || targetUserId <= 0) return res.status(400).json({ error: 'Usuária inválida' });
  const user = db.prepare('SELECT id, tier FROM users WHERE id = ?').get(targetUserId);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  if (user.tier === 'admin') return res.status(403).json({ error: 'Não é possível excluir administradoras' });
  db.prepare('DELETE FROM users WHERE id = ?').run(targetUserId);
  logAdminAction({
    adminId: req.user.id,
    action: 'member_delete',
    targetType: 'user',
    targetId: targetUserId,
  });
  res.json({ ok: true });
});

// GET /api/admin/upgrade-requests — lista pedidos de upgrade pendentes
router.get('/upgrade-requests', (req, res) => {
  const requests = db.prepare(`
    SELECT id, name, email, avatar, joined_at, last_login, upgrade_requested_at
    FROM users
    WHERE tier = 'free' AND upgrade_requested_at IS NOT NULL
    ORDER BY upgrade_requested_at ASC
  `).all();
  res.json({ requests });
});

// PUT /api/admin/upgrade-requests/:id/approve — aprova pedido
router.put('/upgrade-requests/:id/approve', (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) return res.status(400).json({ error: 'Usuária inválida' });
  const user = db.prepare('SELECT id, tier, upgrade_requested_at FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  if (user.tier !== 'free') return res.status(400).json({ error: 'Usuária já não está no plano gratuito' });
  if (!user.upgrade_requested_at) return res.status(400).json({ error: 'Não há pedido pendente para esta usuária' });

  db.prepare("UPDATE users SET tier = 'member', upgrade_requested_at = NULL WHERE id = ?").run(userId);
  const updated = db.prepare(
    'SELECT id, name, email, tier, avatar, phase, joined_at, last_login, notes FROM users WHERE id = ?'
  ).get(userId);
  logAdminAction({
    adminId: req.user.id,
    action: 'upgrade_approve',
    targetType: 'user',
    targetId: userId,
  });
  res.json({ user: updated });
});

// PUT /api/admin/upgrade-requests/:id/reject — rejeita/cancela pedido
router.put('/upgrade-requests/:id/reject', (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) return res.status(400).json({ error: 'Usuária inválida' });
  const user = db.prepare('SELECT id, tier, upgrade_requested_at FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  if (user.tier !== 'free') return res.status(400).json({ error: 'Usuária já não está no plano gratuito' });
  if (!user.upgrade_requested_at) return res.status(400).json({ error: 'Não há pedido pendente para esta usuária' });

  db.prepare('UPDATE users SET upgrade_requested_at = NULL WHERE id = ?').run(userId);
  logAdminAction({
    adminId: req.user.id,
    action: 'upgrade_reject',
    targetType: 'user',
    targetId: userId,
  });
  res.json({ ok: true });
});

// GET /api/admin/content — lista todo o conteúdo
router.get('/content', (req, res) => {
  const { type, phase, active } = req.query;
  const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 1000);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  let query = `
    SELECT id, title, type, phase, description, duration, url, is_free, is_active, sort_order, created_at
    FROM content
  `;
  const conditions = [];
  const params = [];

  if (type) {
    if (!ALLOWED_CONTENT_TYPES.has(type)) return res.status(400).json({ error: 'Tipo inválido' });
    conditions.push('type = ?');
    params.push(type);
  }
  if (phase) {
    conditions.push('phase = ?');
    params.push(phase);
  }
  if (active !== undefined && active !== '') {
    conditions.push('is_active = ?');
    params.push(active === '1' ? 1 : 0);
  }

  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const content = db.prepare(query).all(...params);
  res.json({ content });
});

// POST /api/admin/content — cria item de conteúdo
router.post('/content', (req, res) => {
  const {
    title,
    type = 'audio',
    phase = 'Eternas',
    description = null,
    duration = null,
    url = null,
    is_free = false,
    is_active = true,
    sort_order = 0,
  } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Título é obrigatório' });
  if (title.trim().length > 140) return res.status(400).json({ error: 'Título muito longo' });
  if (!ALLOWED_CONTENT_TYPES.has(type)) return res.status(400).json({ error: 'Tipo inválido' });
  if (url && typeof url === 'string' && url.trim() && !/^https?:\/\//i.test(url.trim())) {
    return res.status(400).json({ error: 'URL inválida. Use http:// ou https://' });
  }

  const result = db.prepare(`
    INSERT INTO content (title, type, phase, description, duration, url, is_free, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    title.trim(),
    type,
    phase,
    description?.trim() || null,
    duration?.trim() || null,
    url?.trim() || null,
    is_free ? 1 : 0,
    is_active ? 1 : 0,
    Number(sort_order) || 0
  );

  const created = db.prepare('SELECT * FROM content WHERE id = ?').get(result.lastInsertRowid);
  logAdminAction({
    adminId: req.user.id,
    action: 'content_create',
    targetType: 'content',
    targetId: result.lastInsertRowid,
    meta: { type: created.type, phase: created.phase },
  });
  res.status(201).json({ content: created });
});

// PUT /api/admin/content/:id — atualiza conteúdo
router.put('/content/:id', (req, res) => {
  const contentId = Number(req.params.id);
  if (!Number.isInteger(contentId) || contentId <= 0) return res.status(400).json({ error: 'Conteúdo inválido' });
  const existing = db.prepare('SELECT * FROM content WHERE id = ?').get(contentId);
  if (!existing) return res.status(404).json({ error: 'Conteúdo não encontrado' });

  const {
    title,
    type,
    phase,
    description,
    duration,
    url,
    is_free,
    is_active,
    sort_order,
  } = req.body;

  const updates = [];
  const params = [];

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 140) return res.status(400).json({ error: 'Título inválido' });
    updates.push('title = ?'); params.push(title.trim());
  }
  if (type !== undefined) {
    if (!ALLOWED_CONTENT_TYPES.has(type)) return res.status(400).json({ error: 'Tipo inválido' });
    updates.push('type = ?'); params.push(type);
  }
  if (phase !== undefined) { updates.push('phase = ?'); params.push(phase); }
  if (description !== undefined) { updates.push('description = ?'); params.push(description?.trim() || null); }
  if (duration !== undefined) { updates.push('duration = ?'); params.push(duration?.trim() || null); }
  if (url !== undefined) {
    if (url && typeof url === 'string' && url.trim() && !/^https?:\/\//i.test(url.trim())) return res.status(400).json({ error: 'URL inválida. Use http:// ou https://' });
    updates.push('url = ?'); params.push(url?.trim() || null);
  }
  if (is_free !== undefined) { updates.push('is_free = ?'); params.push(is_free ? 1 : 0); }
  if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active ? 1 : 0); }
  if (sort_order !== undefined) { updates.push('sort_order = ?'); params.push(Number(sort_order) || 0); }

  if (!updates.length) return res.status(400).json({ error: 'Nenhum campo para atualizar' });

  params.push(contentId);
  db.prepare(`UPDATE content SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updated = db.prepare('SELECT * FROM content WHERE id = ?').get(contentId);
  logAdminAction({
    adminId: req.user.id,
    action: 'content_update',
    targetType: 'content',
    targetId: contentId,
    meta: { fields: Object.keys(req.body || {}) },
  });
  res.json({ content: updated });
});

// DELETE /api/admin/content/:id
router.delete('/content/:id', (req, res) => {
  const contentId = Number(req.params.id);
  if (!Number.isInteger(contentId) || contentId <= 0) return res.status(400).json({ error: 'Conteúdo inválido' });
  const existing = db.prepare('SELECT id FROM content WHERE id = ?').get(contentId);
  if (!existing) return res.status(404).json({ error: 'Conteúdo não encontrado' });
  db.prepare('DELETE FROM content WHERE id = ?').run(contentId);
  logAdminAction({
    adminId: req.user.id,
    action: 'content_delete',
    targetType: 'content',
    targetId: contentId,
  });
  res.json({ ok: true });
});

// GET /api/admin/audit-logs — logs recentes
router.get('/audit-logs', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 300);
  const logs = db.prepare(`
    SELECT l.id, l.action, l.target_type, l.target_id, l.meta, l.created_at, u.name as admin_name, u.email as admin_email
    FROM admin_audit_logs l
    JOIN users u ON u.id = l.admin_id
    ORDER BY l.created_at DESC
    LIMIT ?
  `).all(limit);
  res.json({ logs });
});

module.exports = router;
