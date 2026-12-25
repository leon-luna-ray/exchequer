import express from 'express';
import Budget from '../models/Budget.ts';
import authMiddleware from '../middleware/authMiddleware.ts';
import { writeLimiter } from '../middleware/rateLimits.ts';

const router = express.Router();

const hasName = (error: unknown, name: string) =>
  error instanceof Error && error.name === name;

// The user always comes from the verified token, never from the request.
router.use(authMiddleware);

// GET
router.get('/', async (req, res) => {
  try {
    const { userId } = req.userData;

    const budgets = await Budget.find({ userId })
      .sort({ createdAt: -1 })
      .select('-transactions -userId');
    res.json(budgets);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    res.status(500).json({ error: 'Could not fetch your budgets' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.userData.userId,
    }).select('-userId');

    if (!budget) return res.status(404).json({ error: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    if (hasName(error, 'CastError')) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    console.error('Error fetching budget:', error);
    res.status(500).json({ error: 'Could not fetch the budget' });
  }
});

// POST
router.post('/', writeLimiter, async (req, res) => {
  try {
    const { title, description, amount, localCurrency } = req.body ?? {};

    if (typeof amount !== 'number') {
      return res.status(400).json({ error: 'Please enter an amount' });
    }

    const budget = await Budget.create({
      title,
      description,
      amount,
      localCurrency,
      userId: req.userData.userId,
    });
    res.status(201).json(budget);
  } catch (error) {
    if (hasName(error, 'ValidationError')) {
      return res.status(400).json({ error: 'Please check the budget and try again' });
    }
    console.error('Error creating budget:', error);
    res.status(500).json({ error: 'Could not create the budget' });
  }
});

// DELETE
router.delete('/:id', writeLimiter, async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.userData.userId,
    });

    if (!budget) return res.status(404).json({ error: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    if (hasName(error, 'CastError')) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    console.error('Error deleting budget:', error);
    res.status(500).json({ error: 'Could not delete the budget' });
  }
});

export default router;
