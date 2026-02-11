import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

// Import routes
import employeeRoutes from './routes/employees.routes.js';
import timesheetRoutes from './routes/timesheets.routes.js';
import projectRoutes from './routes/projects.routes.js';
import crmRoutes from './routes/crm.routes.js';
import planningRoutes from './routes/planning.routes.js';
import partnerRoutes from './routes/partner.routes.js';
import saleRoutes from './routes/sale.routes.js';
import aiRoutes from './routes/ai.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import knowledgeRoutes from './routes/knowledge.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import recruitmentRoutes from './routes/recruitment.routes.js';
import marketingRoutes from './routes/marketing.routes.js';
import documentRoutes from './routes/document.routes.js';
import accountingRoutes from './routes/accounting.routes.js';
import timeoffRoutes from './routes/timeoff.routes.js';
import userRoutes from './routes/user.routes.js';
import purchaseRoutes from './routes/purchase.routes.js';

// Import database
import db from './database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https:"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'"]
    }
  }
}));
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for images - serve from the binaries directory
const binariesPath = path.join(__dirname, '../../binaries');
console.log(`📸 Serving images from: ${binariesPath}`);
app.use('/images', express.static(binariesPath));
app.use('/images/binaries', express.static(binariesPath));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/employees', employeeRoutes);
app.use('/api/timesheets', timesheetRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/planning', planningRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/recruitment', recruitmentRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/timeoff', timeoffRoutes);
app.use('/api/users', userRoutes);
app.use('/api/purchases', purchaseRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;
