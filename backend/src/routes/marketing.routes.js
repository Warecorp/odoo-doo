import express from 'express';
import MarketingModel from '../models/marketing.model.js';

const router = express.Router();

// Get all mailings
router.get('/mailings', (req, res) => {
  try {
    const { limit, offset, state } = req.query;
    const mailings = MarketingModel.getMailings({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state
    });
    res.json({ data: mailings });
  } catch (error) {
    console.error('Error fetching mailings:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get mailing lists
router.get('/lists', (req, res) => {
  try {
    const { limit, offset } = req.query;
    const lists = MarketingModel.getLists({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
    res.json({ data: lists });
  } catch (error) {
    console.error('Error fetching mailing lists:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contacts
router.get('/contacts', (req, res) => {
  try {
    const { limit, offset, list_id } = req.query;
    const contacts = MarketingModel.getContacts({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      list_id: list_id ? parseInt(list_id) : undefined
    });
    res.json({ data: contacts });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = MarketingModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching marketing stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single mailing by ID
router.get('/mailings/:id', (req, res) => {
  try {
    const mailing = MarketingModel.getById(parseInt(req.params.id));
    if (!mailing) {
      return res.status(404).json({ error: 'Mailing not found' });
    }
    res.json(mailing);
  } catch (error) {
    console.error('Error fetching mailing:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
