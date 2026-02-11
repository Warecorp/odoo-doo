import express from 'express';
import PurchaseModel from '../models/purchase.model.js';

const router = express.Router();

// Get all purchase orders
router.get('/', (req, res) => {
  try {
    const { limit, offset, state, partner_id, date_from, date_to } = req.query;
    const orders = PurchaseModel.getAll({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state,
      partner_id: partner_id ? parseInt(partner_id) : undefined,
      date_from,
      date_to
    });
    res.json({ data: orders });
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single purchase order with lines
router.get('/:id', (req, res) => {
  try {
    const order = PurchaseModel.getById(parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ error: 'Purchase order not found' });
    }
    res.json(order);
  } catch (error) {
    console.error('Error fetching purchase order:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = PurchaseModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching purchase stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
