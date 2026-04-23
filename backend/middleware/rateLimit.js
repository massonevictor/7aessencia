const buckets = new Map();

function clearExpired(now) {
  for (const [key, value] of buckets.entries()) {
    if (value.resetAt <= now) buckets.delete(key);
  }
}

function createRateLimit({ windowMs, max, keyPrefix = 'global' }) {
  return function rateLimit(req, res, next) {
    const now = Date.now();
    if (buckets.size > 20000) clearExpired(now);

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (current.count >= max) {
      return res.status(429).json({ error: 'Muitas requisições. Tente novamente em instantes.' });
    }

    current.count += 1;
    buckets.set(key, current);
    return next();
  };
}

module.exports = { createRateLimit };
