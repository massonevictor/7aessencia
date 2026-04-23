const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { PORT, ALLOWED_ORIGINS } = require('./config');
const { createRateLimit } = require('./middleware/rateLimit');

// Inicializa o banco antes de qualquer rota
require('./db');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const postsRoutes = require('./routes/posts');
const diaryRoutes = require('./routes/diary');
const testimonialsRoutes = require('./routes/testimonials');
const contentRoutes = require('./routes/content');

const app = express();

app.use(cors({
  origin: (origin, cb) => {
    // Permite chamadas sem origin (curl, SSR etc.)
    if (!origin) return cb(null, true);
    // Permite localhost em desenvolvimento
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, true);
    // Permite domínios de produção
    if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '256kb' }));
app.use('/api', createRateLimit({ windowMs: 60 * 1000, max: 240, keyPrefix: 'api' }));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/diary', diaryRoutes);
app.use('/api/testimonials', testimonialsRoutes);
app.use('/api/content', contentRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`\n🌸 7ª Essência API rodando em http://localhost:${PORT}\n`);
});
