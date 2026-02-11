import express from 'express';
import UserModel from '../models/user.model.js';

const router = express.Router();

// Get stats (must be before /:id route)
router.get('/stats', (req, res) => {
  try {
    const stats = UserModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/', (req, res) => {
  try {
    const { limit, offset, active } = req.query;
    const users = UserModel.getAll({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      active: active !== undefined ? active === 'true' : undefined
    });
    res.json({ data: users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single user
router.get('/:id', (req, res) => {
  try {
    const user = UserModel.getById(parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
