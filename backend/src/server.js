require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const isAllowedOrigin = (origin) => {
    if (!origin) return true;
    const clean = origin.replace(/\/+$/, '');
    return allowedOrigins.some((pattern) => {
      if (pattern === '*' || pattern === clean) return true;
      if (pattern.includes('*')) {
        const regex = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
        return regex.test(clean);
      }
      return false;
    });
  };

  app.use(
    cors({
      origin: (origin, cb) =>
        isAllowedOrigin(origin) ? cb(null, true) : cb(new Error(`CORS blocked for ${origin}`)),
    })
  );

  app.use(express.json({ limit: '6mb' }));

  app.get('/', (req, res) => {
    res.json({ name: 'TaskPlanet Social API', status: 'running' });
  });

  app.get('/api/health', async (req, res) => {
    const ready = mongoose.connection.readyState === 1;
    const collections = ready
      ? (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort()
      : [];
    res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'degraded', collections });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);

  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ message: 'Image payload too large (max 3 MB).' });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format.' });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Account already exists with that email.' });
    }
    console.error('[Error]', err.message);
    return res.status(500).json({ message: err.message || 'Server error.' });
  });

  return app;
}

async function start() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('[DB] Connected to MongoDB');

  const port = Number(process.env.PORT) || 5000;
  createApp().listen(port, () => console.log(`[API] http://localhost:${port}`));
}

if (require.main === module) {
  start().catch((err) => {
    console.error('[Fatal]', err.message);
    process.exit(1);
  });
}

module.exports = { createApp };
