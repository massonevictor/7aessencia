const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('../config');

const router = express.Router();

function parseUser(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), JWT_SECRET);
  } catch {
    return null;
  }
}

// GET /api/content?phase=&type=
router.get('/', (req, res) => {
  const { phase, type } = req.query;
  const user = parseUser(req);
  const isMember = user?.tier === 'member' || user?.tier === 'admin';

  let query = `
    SELECT id, title, type, phase, description, duration, url, is_free, is_active, sort_order, created_at
    FROM content
    WHERE is_active = 1
  `;
  const params = [];

  if (!isMember) query += ' AND is_free = 1';
  if (phase) {
    query += ' AND phase = ?';
    params.push(phase);
  }
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  query += ' ORDER BY sort_order ASC, created_at DESC';

  const content = db.prepare(query).all(...params);
  res.json({ content });
});

module.exports = router;
