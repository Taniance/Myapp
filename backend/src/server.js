require('dotenv').config();

const createApp = require('./app');
const { testConnection } = require('./config/database');
const { initRedis } = require('./config/redis');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Initialize Redis
    console.log('Connecting to Redis...');
    await initRedis();

    // Test database connection
    console.log('Connecting to database...');
    const dbConnected = await testConnection();
    if (!dbConnected) {
      throw new Error('Failed to connect to database');
    }

    // Create and start Express app
    const app = createApp();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });

  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
