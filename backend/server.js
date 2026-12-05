const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const swaggerUi = require('swagger-ui-express');
const usersRouter = require('./routes/users');
const authRouter = require('./routes/auth');
const poisRouter = require('./routes/pois');
const ratingsRouter = require('./routes/ratings');
const preferencesRouter = require('./routes/preferences');
const userDataRouter = require('./routes/userData');
const openapiSpec = require('./openapi');
require('dotenv').config();

function createApp(pool) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
  app.get('/openapi.json', (req, res) => res.json(openapiSpec));

  app.use((req, res, next) => {
    req.db = pool;
    next();
  });

  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      databaseConfigured: Boolean(process.env.DATABASE_URL),
      message: 'BRAGAm API Server Running',
    });
  });

  app.use('/api', poisRouter);
  app.use('/api', ratingsRouter);
  app.use('/api', preferencesRouter);
  app.use('/api/users/:userId', (req, res, next) => {
    if (/^\/(?:trips|bookmarks|visits)(?:\/|$)/.test(req.path)) {
      return userDataRouter(req, res, next);
    }
    next();
  });
  app.use('/api/users', usersRouter);
  app.use('/api/auth', authRouter);

  app.use((error, req, res, next) => {
    console.error('Database request failed:', error.code || 'unknown', error.message || '');
    res.status(500).json({ error: 'Database request failed.' });
  });

  return app;
}

function createPool() {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    // Fail the request with an error instead of hanging forever when the pooler is full/unreachable.
    connectionTimeoutMillis: 10000,
    // Serverless platforms (Vercel) run many small instances; keep each one's pool tiny.
    max: process.env.VERCEL ? 3 : 10,
  });
}

// `node server.js` (local / Render / Railway): run a long-lived HTTP server.
if (require.main === module) {
  createApp(createPool()).listen(process.env.PORT || 5000, () =>
    console.log('BRAGAm API server ready')
  );
}

// Vercel imports this file instead and needs the app (a request handler) as the default
// export. The app and its pool are created on the first request, so tests that only
// import createApp never open a database pool.
let serverlessApp;
function handler(req, res) {
  serverlessApp = serverlessApp || createApp(createPool());
  return serverlessApp(req, res);
}

module.exports = handler;
module.exports.createApp = createApp;