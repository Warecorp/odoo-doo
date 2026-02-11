import app from './app.js';
import db from './database/db.js';

const PORT = process.env.PORT || 3001;

// Start server
app.listen(PORT, () => {
  console.log('🚀 Odoo Doo Backend');
  console.log(`   Port: ${PORT}`);
  console.log(`   Database: ${db.get() ? 'Connected' : 'Not connected'}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('\n📡 API Endpoints:');
  console.log('   /api/employees     - Employee management');
  console.log('   /api/timesheets    - Timesheet data');
  console.log('   /api/projects      - Project management');
  console.log('   /api/crm           - CRM pipeline');
  console.log('   /api/planning      - Resource planning');
  console.log('   /api/partners      - Contacts & companies');
  console.log('   /api/sales         - Sales orders');
  console.log('   /api/knowledge     - Knowledge Base (wiki)');
  console.log('   /api/expenses      - Expense management');
  console.log('   /api/recruitment   - Recruitment pipeline');
  console.log('   /api/marketing     - Email marketing');
  console.log('   /api/documents     - Document management');
  console.log('   /api/accounting    - Accounting & invoices');
  console.log('   /api/timeoff       - Time off requests');
  console.log('   /api/users         - User management');
  console.log('   /api/purchases     - Purchase orders');
  console.log('   /api/ai            - Claude AI queries');
  console.log('   /api/dashboard     - Dashboard data');
  console.log('\n✨ Server ready\n');
});

export default app;
