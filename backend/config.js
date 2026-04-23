const DEFAULT_JWT_SECRET = '7a-essencia-secret-local-dev-key';
const JWT_SECRET = process.env.JWT_SECRET || DEFAULT_JWT_SECRET;

if (process.env.NODE_ENV === 'production' && JWT_SECRET === DEFAULT_JWT_SECRET) {
  throw new Error('JWT_SECRET obrigatório em produção');
}

module.exports = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET,
  JWT_EXPIRES: '7d',
  ALLOWED_ORIGINS: (
    process.env.ALLOWED_ORIGINS ||
    'https://7aessencia.com.br,https://www.7aessencia.com.br'
  )
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
};
