const { app } = require('@azure/functions');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

// Import routes
const employeeRoutes = require('./src/routes/employees.routes');
const timesheetRoutes = require('./src/routes/timesheets.routes');
const projectRoutes = require('./src/routes/projects.routes');
const crmRoutes = require('./src/routes/crm.routes');
const planningRoutes = require('./src/routes/planning.routes');
const aiRoutes = require('./src/routes/ai.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');

const expressApp = express();

// Middleware
expressApp.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
expressApp.use(cors());
expressApp.use(express.json({ limit: '10mb' }));

// Static files for images
expressApp.use('/images', express.static(path.join(__dirname, '../binaries')));

// Health check
expressApp.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
expressApp.use('/employees', employeeRoutes);
expressApp.use('/timesheets', timesheetRoutes);
expressApp.use('/projects', projectRoutes);
expressApp.use('/crm', crmRoutes);
expressApp.use('/planning', planningRoutes);
expressApp.use('/ai', aiRoutes);
expressApp.use('/dashboard', dashboardRoutes);

// Azure Functions handler
app.http('api', {
  route: '{*path}',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  handler: async (request, context) => {
    // Convert Azure Functions request to Express request
    const url = new URL(request.url);
    const pathname = url.pathname.replace('/api/', '/');
    
    // Create a mock Express request/response
    return new Promise((resolve) => {
      const req = {
        method: request.method,
        url: pathname + url.search,
        headers: Object.fromEntries(request.headers.entries()),
        body: request.body,
        query: Object.fromEntries(url.searchParams.entries()),
      };

      const res = {
        statusCode: 200,
        headers: new Map(),
        body: null,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(data) {
          this.body = JSON.stringify(data);
          this.headers.set('content-type', 'application/json');
          resolve({
            status: this.statusCode,
            headers: Object.fromEntries(this.headers),
            body: this.body,
          });
        },
        send(data) {
          this.body = data;
          resolve({
            status: this.statusCode,
            headers: Object.fromEntries(this.headers),
            body: this.body,
          });
        },
        setHeader(key, value) {
          this.headers.set(key, value);
        },
      };

      expressApp(req, res);
    });
  }
});
