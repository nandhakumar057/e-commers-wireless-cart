import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { config, isProduction, supabaseConfigured, supabaseAdminConfigured } from './src/config/index.js';
import routes from './src/routes/index.js';
import { notFound, errorHandler } from './src/middleware/errorHandler.js';
import { apiLimiter } from './src/middleware/rateLimiter.js';
import './src/config/razorpay.js'; // initialize (logs mode)
import './src/config/supabase.js'; // initialize (logs mode)

const app = express();

// ---------- Security ----------
app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: isProduction ? config.clientUrl : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(compression());
if (!isProduction) app.use(morgan('dev'));

// Global rate limit
app.use('/api', apiLimiter);

// ---------- Routes ----------
app.get('/', (req, res) =>
  res.json({ name: 'ShopSphere API', version: '1.0.0', docs: '/api/health' })
);
app.use('/api', routes);

// ---------- Serve built client (single-service production deploy) ----------
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../client/dist');
if (isProduction && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // SPA fallback — everything that isn't an API route serves index.html
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.method !== 'GET') return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
  console.log(`📦 Serving client build from ${clientDist}`);
}

// ---------- Errors ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Boot ----------
const start = async () => {
  try {
    app.listen(config.port, () => {
      console.log(`🚀 ShopSphere API running on http://localhost:${config.port}`);
      console.log(`   Environment: ${config.env}`);
      console.log(
        !supabaseConfigured
          ? '   Database: Supabase NOT configured — set SUPABASE_URL (+ a key) in server/.env'
          : supabaseAdminConfigured
            ? '   Database: Supabase (PostgreSQL + Auth)'
            : '   Database: Supabase connected (anon key) — add SUPABASE_SERVICE_ROLE_KEY for auth & writes'
      );
    });
  } catch (err) {
    console.error('Server failed to start:', err.message);
    process.exit(1);
  }
};

start();

export default app;
