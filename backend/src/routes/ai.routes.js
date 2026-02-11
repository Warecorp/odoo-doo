import express from 'express';
import aiClient from '../ai/claude-client.js';

const router = express.Router();

// Models available
const MODELS = [
  { id: 'claude-3-haiku-20240307', name: 'Claude Haiku', description: 'Fast, cost-effective' },
  { id: 'claude-3-sonnet-20240229', name: 'Claude Sonnet', description: 'Balanced performance' },
  { id: 'claude-3-opus-20240229', name: 'Claude Opus', description: 'Most powerful' }
];

// Initialize AI with API key
router.post('/init', (req, res) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey) {
      return res.status(400).json({ error: 'API key required' });
    }
    
    const success = aiClient.initialize(apiKey);
    if (success) {
      res.json({ success: true, message: 'AI client initialized' });
    } else {
      res.status(500).json({ error: 'Failed to initialize AI client' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available models
router.get('/models', (req, res) => {
  res.json(MODELS);
});

// Query AI
router.post('/query', async (req, res) => {
  try {
    const { question, model = 'claude-3-haiku-20240307' } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question required' });
    }

    const result = await aiClient.query(question, model);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get suggested queries
router.get('/suggestions', async (req, res) => {
  try {
    const { context = 'general' } = req.query;
    const suggestions = await aiClient.suggestQueries(context);
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
