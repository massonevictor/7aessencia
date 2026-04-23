const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'essencia.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    name                 TEXT    NOT NULL,
    email                TEXT    NOT NULL UNIQUE,
    password             TEXT    NOT NULL,
    tier                 TEXT    NOT NULL DEFAULT 'free' CHECK(tier IN ('free', 'member', 'admin')),
    avatar               TEXT    NOT NULL DEFAULT '🌸',
    phase                INTEGER NOT NULL DEFAULT 1,
    joined_at            TEXT    NOT NULL DEFAULT (datetime('now')),
    last_login           TEXT,
    notes                TEXT,
    upgrade_requested_at TEXT
  );

  CREATE TABLE IF NOT EXISTS posts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    content      TEXT    NOT NULL,
    phase        TEXT    NOT NULL DEFAULT 'Eternas',
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    likes        INTEGER NOT NULL DEFAULT 0,
    created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS post_likes (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, post_id)
  );

  CREATE TABLE IF NOT EXISTS diary_entries (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content    TEXT    NOT NULL,
    phase      TEXT    NOT NULL DEFAULT 'Eternas',
    prompt     TEXT,
    is_public  INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    before_text  TEXT    NOT NULL,
    after_text   TEXT    NOT NULL,
    name_display TEXT    NOT NULL,
    city         TEXT,
    phase        TEXT    NOT NULL DEFAULT 'Eternas',
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    is_approved  INTEGER NOT NULL DEFAULT 0,
    created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS content (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    type        TEXT    NOT NULL DEFAULT 'audio' CHECK(type IN ('audio','text','workshop','exercise','video')),
    phase       TEXT    NOT NULL DEFAULT 'Eternas',
    description TEXT,
    duration    TEXT,
    url         TEXT,
    is_free     INTEGER NOT NULL DEFAULT 0,
    is_active   INTEGER NOT NULL DEFAULT 1,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action      TEXT    NOT NULL,
    target_type TEXT    NOT NULL,
    target_id   INTEGER,
    meta        TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

// Migração: adiciona upgrade_requested_at se não existir
try {
  db.exec("ALTER TABLE users ADD COLUMN upgrade_requested_at TEXT");
} catch { /* coluna já existe */ }

// Seed admin se não existir
const adminExists = db.prepare("SELECT id FROM users WHERE tier = 'admin' LIMIT 1").get();
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare(
    "INSERT INTO users (name, email, password, tier, avatar) VALUES (?, ?, ?, 'admin', '👑')"
  ).run('Administradora', 'admin@essencia.com', hash);
  console.log('[DB] Admin criada: admin@essencia.com / admin123');
}

module.exports = db;
