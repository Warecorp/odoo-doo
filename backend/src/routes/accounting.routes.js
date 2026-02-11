import express from 'express';
import AccountingModel from '../models/accounting.model.js';

const router = express.Router();

// Get all invoices/bills
router.get('/invoices', (req, res) => {
  try {
    const { limit, offset, move_type, state, date_from, date_to, partner_id } = req.query;
    const invoices = AccountingModel.getInvoices({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      move_type,
      state,
      date_from,
      date_to,
      partner_id: partner_id ? parseInt(partner_id) : undefined
    });
    res.json({ data: invoices });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single invoice with lines
router.get('/invoices/:id', (req, res) => {
  try {
    const invoice = AccountingModel.getInvoiceById(parseInt(req.params.id));
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get payments
router.get('/payments', (req, res) => {
  try {
    const { limit, offset, state, payment_type, date_from, date_to } = req.query;
    const payments = AccountingModel.getPayments({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state,
      payment_type,
      date_from,
      date_to
    });
    res.json({ data: payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single payment
router.get('/payments/:id', (req, res) => {
  try {
    const payment = AccountingModel.getPaymentById(parseInt(req.params.id));
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = AccountingModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching accounting stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get journals
router.get('/journals', (req, res) => {
  try {
    const journals = AccountingModel.getJournals();
    res.json({ data: journals });
  } catch (error) {
    console.error('Error fetching journals:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get chart of accounts
router.get('/accounts', (req, res) => {
  try {
    const { account_type } = req.query;
    const accounts = AccountingModel.getAccounts({ account_type });
    res.json({ data: accounts });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
