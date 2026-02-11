import express from 'express';
import saleModel from '../models/sale.model.js';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { limit = 50, offset = 0, state, search } = req.query;
    const orders = saleModel.getAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      state,
      search
    });
    
    res.json({ data: orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/meta/stats', (req, res) => {
  try {
    const stats = saleModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const order = saleModel.getById(parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ error: 'Sales order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
