import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import app from './backend/src/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = parseInt(process.env.PORT || '8080', 10);

console.log('🚀 Starting Odoo Doo Server');
console.log(`   Environment: ${process.env.NODE_ENV || 'production'}`);
console.log(`   Port: ${PORT}`);

// Create a new Express app that combines backend API and serves frontend static files
const server = express();

// Mount backend API routes FIRST (includes /api/*, /images/*, /health)
server.use(app);

// Serve Next.js static assets
const frontendDistPath = join(__dirname, 'frontend', 'dist');
console.log(`   Serving frontend from: ${frontendDistPath}`);

// Serve _next static files (JS, CSS, etc.)
// Map /_next/static to frontend/dist/static
server.use('/_next/static', express.static(join(frontendDistPath, 'static'), {
  setHeaders: (res, path) => {
    // Set correct content types for JavaScript
    if (path.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
    } else if (path.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=UTF-8');
    }
  }
}));

// Handle frontend routes - serve index.html for ALL routes (SPA mode)
// This allows Next.js client-side router to handle all routing
server.get('*', (req, res, next) => {
  // Skip if this is an API, images, or health request that wasn't handled
  if (req.path.startsWith('/api/') || req.path.startsWith('/images/') || req.path === '/health') {
    return next(); // Let Express return 404
  }

  // Always serve index.html - Next.js router will handle the actual routing
  const htmlPath = join(frontendDistPath, 'server', 'app', 'index.html');

  if (!existsSync(htmlPath)) {
    return res.status(404).send('Page not found');
  }

  res.sendFile(htmlPath);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✨ Server ready on port ${PORT}\n`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});
