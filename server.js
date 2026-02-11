import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '8080', 10);

console.log('=== Odoo Doo Unified Server Starting ===');
console.log(`Environment: ${process.env.NODE_ENV || 'production'}`);
console.log(`Port: ${port}`);
console.log(`Dev mode: ${dev}`);
console.log(`Working directory: ${process.cwd()}`);
console.log(`__dirname: ${__dirname}`);

// Check for required directories
const frontendDir = join(__dirname, 'frontend');
const frontendDistDir = join(frontendDir, 'dist');
const backendDir = join(__dirname, 'backend');

console.log(`\nChecking directories:`);
console.log(`  frontend/: ${existsSync(frontendDir) ? '✓' : '✗'}`);
console.log(`  frontend/dist/: ${existsSync(frontendDistDir) ? '✓' : '✗'}`);
console.log(`  backend/: ${existsSync(backendDir) ? '✓' : '✗'}`);

let app;
let nextApp;
let handle;

// Import backend app
console.log('\nImporting backend app...');
try {
  const backendModule = await import('./backend/src/app.js');
  app = backendModule.default;
  console.log('✓ Backend app imported successfully');
} catch (err) {
  console.error('✗ Failed to import backend app:', err.message);
  console.error(err.stack);
  process.exit(1);
}

// Initialize Next.js
console.log('\nInitializing Next.js...');
try {
  const next = (await import('next')).default;
  nextApp = next({
    dev,
    dir: './frontend'
  });
  handle = nextApp.getRequestHandler();
  console.log('✓ Next.js initialized');
} catch (err) {
  console.error('✗ Failed to initialize Next.js:', err.message);
  console.error(err.stack);
  process.exit(1);
}

// Prepare Next.js
console.log('\nPreparing Next.js...');
nextApp.prepare().then(() => {
  console.log('✓ Next.js prepared successfully');

  // Create HTTP server
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);

      // Route API, images, and health endpoints to Express
      if (
        url.pathname.startsWith('/api/') ||
        url.pathname.startsWith('/images/') ||
        url.pathname === '/health'
      ) {
        app(req, res);
      } else {
        // Everything else goes to Next.js
        await handle(req, res);
      }
    } catch (err) {
      console.error('Error handling request:', err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  });

  server.listen(port, '0.0.0.0', () => {
    console.log('\n🚀 Odoo Doo Unified Server');
    console.log(`   Listening on: http://0.0.0.0:${port}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'production'}`);
    console.log(`   Frontend: Next.js SSR`);
    console.log(`   Backend: Express API`);
    console.log('\n✨ Server ready\n');
  });

  server.on('error', (err) => {
    console.error('Server error:', err);
    process.exit(1);
  });
}).catch((err) => {
  console.error('✗ Failed to prepare Next.js:', err.message);
  console.error(err.stack);
  process.exit(1);
});

// Handle uncaught errors
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
