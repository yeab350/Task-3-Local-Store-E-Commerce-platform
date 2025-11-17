const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const net = require('net');
const connectDB = require('./config/db');
const ensureProducts = require('./utils/ensureProducts');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve everything under uploads/ (e.g., /uploads/images/*.png)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/media', require('./routes/media'));
app.use('/api/support', require('./routes/support'));

const normalizePort = (value) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return 5000;
  }
  return parsed;
};

const DEFAULT_PORT = normalizePort(process.env.PORT || 5000);
let server = null;
let shuttingDown = false;

const MAX_PORT_SHIFT = 50;

const findAvailablePort = (preferredPort, allowShift, attempt = 0) =>
  new Promise((resolve, reject) => {
    const tester = net.createServer();

    tester.once('error', (err) => {
      tester.close();
      const nextPort = preferredPort + 1;
      if (err.code === 'EADDRINUSE' && allowShift && attempt < MAX_PORT_SHIFT) {
        console.warn(`⚠️  Port ${preferredPort} busy. Trying ${nextPort}...`);
        resolve(findAvailablePort(nextPort, allowShift, attempt + 1));
      } else {
        reject(err);
      }
    });

    tester.once('listening', () => {
      tester.close(() => resolve(preferredPort));
    });

    tester.listen(preferredPort, '0.0.0.0');
  });

const startServer = async () => {
  if (server) {
    console.warn('ℹ️  Server is already running; skipping duplicate start call.');
    return server;
  }

  const { inMemory } = await connectDB();
  await ensureProducts().catch((err) => {
    console.error('❌ Failed to seed products:', err.message);
  });

  if (inMemory) {
    console.log('ℹ️  Running with in-memory MongoDB. Data will reset on restart.');
  }

  const allowShift = !process.env.PORT;
  let port;
  try {
    port = await findAvailablePort(DEFAULT_PORT, allowShift);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      const e = new Error(
        `Port ${DEFAULT_PORT} is in use. Stop the other process or set PORT to a free number.`
      );
      e.code = 'EADDRINUSE';
      throw e;
    }
    throw err;
  }

  server = app.listen(port, () => console.log(`🚀 Server running on port ${port}`));
  server.on('error', (err) => {
    console.error('❌ Server error:', err);
  });

  server.on('close', () => {
    server = null;
  });

  return server;
};

const gracefulShutdown = async (signal, exitCode = 0, forwardSignal) => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`⚙️  Received ${signal}. Shutting down gracefully...`);

  const closeServer = () =>
    new Promise((resolve) => {
      if (!server) {
        return resolve();
      }
      server.close(() => {
        server = null;
        resolve();
      });
    });

  try {
    await closeServer();
    await connectDB.stop?.();
  } finally {
    shuttingDown = false;
    if (forwardSignal) {
      process.kill(process.pid, forwardSignal);
    } else {
      process.exit(exitCode);
    }
  }
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('❌ Failed to start server:', err.message);
    if (err && (err.code === 'EADDRINUSE' || /is in use/i.test(err.message))) {
      console.error(
        'ℹ️  Exiting without restart to avoid nodemon loop. Free the port or change PORT and try again.'
      );
      process.exit(0);
    }
    process.exit(1);
  });

  process.once('SIGINT', () => gracefulShutdown('SIGINT'));
  process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.once('SIGUSR2', () => gracefulShutdown('SIGUSR2', 0, 'SIGUSR2'));

  process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled rejection:', err);
    gracefulShutdown('unhandledRejection', 1);
  });

  process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught exception:', err);
    gracefulShutdown('uncaughtException', 1);
  });
}

module.exports = { app, startServer };
