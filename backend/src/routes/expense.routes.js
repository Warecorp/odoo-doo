import express from 'express';
import ExpenseModel from '../models/expense.model.js';

const router = express.Router();

// Get all expenses
router.get('/', (req, res) => {
  try {
    const { limit, offset, state, employee_id } = req.query;
    const expenses = ExpenseModel.getAll({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state,
      employee_id: employee_id ? parseInt(employee_id) : undefined
    });
    res.json({ data: expenses });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get expense sheets
router.get('/sheets', (req, res) => {
  try {
    const { limit, offset, state } = req.query;
    const sheets = ExpenseModel.getSheets({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state
    });
    res.json({ data: sheets });
  } catch (error) {
    console.error('Error fetching expense sheets:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = ExpenseModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching expense stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
