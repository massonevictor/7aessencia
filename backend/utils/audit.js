const db = require('../db');

function logAdminAction({ adminId, action, targetType, targetId = null, meta = null }) {
  try {
    db.prepare(`
      INSERT INTO admin_audit_logs (admin_id, action, target_type, target_id, meta)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      adminId,
      action,
      targetType,
      targetId,
      meta ? JSON.stringify(meta) : null
    );
  } catch {
    // Não deve quebrar o fluxo principal por falha de auditoria.
  }
}

module.exports = { logAdminAction };
