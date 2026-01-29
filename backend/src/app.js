const express = require('express');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const { getRedisClient } = require('./config/redis');
const { apiLimiter } = require('./middleware/rateLimiter');

// Routes
const authRoutes = require('./routes/auth.routes');
const pageRoutes = require('./routes/page.routes');
const tokenRoutes = require('./routes/token.routes');
const accessRoutes = require('./routes/access.routes');
const uploadRoutes = require('./routes/upload.routes');

function createApp() {
  const app = express();

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: false // Disable CSP for the gesture page with inline scripts
  }));

  // CORS configuration
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
  }));

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Session configuration with Redis
  const redisClient = getRedisClient();
  app.use(session({
    store: new RedisStore({ client: redisClient }),
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Rate limiting
  app.use('/api/', apiLimiter);

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/pages', pageRoutes);
  app.use('/api/pages', tokenRoutes); // Token routes under /api/pages/:pageId/tokens
  app.use('/api', tokenRoutes); // Also mount for /api/tokens/:tokenId
  app.use('/api/pages', uploadRoutes); // Upload routes under /api/pages/:pageId/images
  app.use('/api', uploadRoutes); // Also mount for /api/images/:imageId

  // Public page access route
  app.use('/p', accessRoutes);

  // Static files - uploaded images
  app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

  // Default images (from test directory)
  app.use('/uploads/default', express.static(path.join(__dirname, '../../test')));

  // Static pages serving
  app.use('/static-pages', express.static(path.join(__dirname, '../../static-pages')));

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
  });

  return app;
}

module.exports = createApp;
