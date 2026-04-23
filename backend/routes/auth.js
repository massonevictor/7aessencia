const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { JWT_SECRET, JWT_EXPIRES } = require('../config');
const { createRateLimit } = require('../middleware/rateLimit');

const router = express.Router();
const authRateLimit = createRateLimit({ windowMs: 15 * 60 * 1000, max: 25, keyPrefix: 'auth' });
const upgradeRateLimit = createRateLimit({ windowMs: 10 * 60 * 1000, max: 10, keyPrefix: 'upgrade' });

const AVATARS = ['🌸', '🌺', '🌙', '✨', '🦋', '🌿', '💜', '🌹', '🕊️', '🌊'];

function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, tier: user.tier, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

function safeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

// POST /api/auth/register
router.post('/register', authRateLimit, (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    return res.status(400).json({ error: 'Nome inválido' });
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
  }
  if (password.length > 120) {
    return res.status(400).json({ error: 'Senha inválida' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Este e-mail já está cadastrado' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  const result = db.prepare(
    'INSERT INTO users (name, email, password, avatar) VALUES (?, ?, ?, ?)'
  ).run(name.trim(), email.toLowerCase(), hash, avatar);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);

  res.status(201).json({ token: makeToken(user), user: safeUser(user) });
});

// POST /api/auth/login
router.post('/login', authRateLimit, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Dados inválidos' });
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'E-mail ou senha incorretos' });
  }
  db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?").run(user.id);
  res.json({ token: makeToken(user), user: safeUser(user) });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  res.json({ user: safeUser(user) });
});

// POST /api/auth/upgrade-request
router.post('/upgrade-request', requireAuth, upgradeRateLimit, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });

  if (user.tier === 'member' || user.tier === 'admin') {
    return res.status(400).json({ error: 'Sua conta já possui acesso de membro' });
  }
  if (user.upgrade_requested_at) {
    return res.status(400).json({ error: 'Solicitação de upgrade já enviada e pendente de confirmação' });
  }

  db.prepare("UPDATE users SET upgrade_requested_at = datetime('now') WHERE id = ?").run(req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({
    user: safeUser(updated),
    message: 'Solicitação enviada. A administradora confirmará seu upgrade após o pagamento.',
  });
});

// Compat: mantém rota antiga para não quebrar o frontend existente
router.post('/upgrade', requireAuth, upgradeRateLimit, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuária não encontrada' });
  if (user.tier === 'member' || user.tier === 'admin') {
    return res.status(400).json({ error: 'Sua conta já possui acesso de membro' });
  }
  if (!user.upgrade_requested_at) {
    db.prepare("UPDATE users SET upgrade_requested_at = datetime('now') WHERE id = ?").run(req.user.id);
  }
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({
    user: safeUser(updated),
    message: 'Solicitação enviada. Aguardando confirmação manual do pagamento.',
  });
});

module.exports = router;
