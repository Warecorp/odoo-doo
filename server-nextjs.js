import express from 'express';
import next from 'next';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import app from './backend/src/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = parseInt(process.env.PORT || '8080', 10);
const dev = false; // Production mode

console.log('🚀 Starting Odoo Doo Server with Next.js');
console.log(`   Environment: ${process.env.NODE_ENV || 'production'}`);
console.log(`   Port: ${PORT}`);

// Initialize Next.js from the frontend directory
const nextApp = next({
  dev,
  dir: join(__dirname, 'frontend'),
  conf: {
    distDir: 'dist',
  },
});

const handle = nextApp.getRequestHandler();

nextApp.prepare().then(() => {
  const server = express();

  // Mount backend API routes FIRST (includes /api/*, /images/*, /health)
  server.use(app);

  // Handle all other requests with Next.js
  server.get('*', (req, res) => {
    // Skip if this is an API, images, or health request
    if (req.path.startsWith('/api/') || req.path.startsWith('/images/') || req.path === '/health') {
      return res.status(404).send('Not found');
    }

    return handle(req, res);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`\n✨ Server ready on port ${PORT}\n`);
  });

  server.on('error', (err) => {
    console.error('Server error:', err);
    process.exit(1);
  });
}).catch((err) => {
  console.error('Failed to start Next.js:', err);
  process.exit(1);
});
