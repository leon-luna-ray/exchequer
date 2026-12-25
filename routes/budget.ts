import express from 'express';
import mongoose from 'mongoose';
import { getRate } from '../lib/rates.ts';
import Budget from '../models/Budget.ts';
import authMiddleware from '../middleware/authMiddleware.ts';
import { writeLimiter } from '../middleware/rateLimits.ts';

const router = express.Router();

const hasName = (error: unknown, name: string) =>
  error instanceof Error && error.name === name;

const MAX_RATE = 1e9;

// ISO 4217 codes, such as EUR
const CURRENCIES = new Set(Intl.supportedValuesOf('currency'));

const isCurrency = (value: unknown): value is string =>
  typeof value === 'string' && CURRENCIES.has(value);

const isRate = (value: unknown): value is number =>
  typeof value === 'number' && value > 0 && value <= MAX_RATE;

// Today's rate as budget fields. The rate is left out when it isn't known.
const getAutoRate = async (localCurrency: unknown, homeCurrency: unknown) => {
  const known =
    isCurrency(localCurrency) && isCurrency(homeCurrency)
      ? await getRate(localCurrency, homeCurrency)
      : null;
  return { rateSource: 'auto' as const, rate: known?.rate, rateUpdatedAt: known?.updatedAt };
};

const withoutOwner = (budget: { toObject: () => object }) => ({
  ...budget.toObject(),
  userId: undefined,
});

// The user always comes from the verified token, never from the request.
router.use(authMiddleware);

// GET
router.get('/', async (req, res) => {
  try {
    const { userId } = req.userData;

    const budgets = await Budget.aggregate([
      // Unlike find, aggregate doesn't turn text into an ID
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $sort: { createdAt: -1 } },
      { $addFields: { spent: { $sum: '$transactions.amount' } } },
      { $unset: ['transactions', 'userId'] },
    ]);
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

    if (budget.homeCurrency && budget.rateSource !== 'manual') {
      const { localCurrency, homeCurrency } = budget;
      const latest = await getAutoRate(localCurrency, homeCurrency);

      // Without a new rate, the last one stays, with its date
      if (latest.rate && latest.rate !== budget.rate) {
        budget.set(latest);
        // Skipped if the budget was changed in the meantime
        await Budget.updateOne(
          { _id: budget._id, localCurrency, homeCurrency, rateSource: { $ne: 'manual' } },
          { $set: latest }
        );
      }
    }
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
    const { title, description, amount, localCurrency, homeCurrency } = req.body ?? {};

    if (typeof amount !== 'number') {
      return res.status(400).json({ error: 'Please enter an amount' });
    }
    if (!isCurrency(localCurrency) || !isCurrency(homeCurrency)) {
      return res.status(400).json({ error: 'Please choose both currencies' });
    }

    const budget = await Budget.create({
      title,
      description,
      amount,
      localCurrency,
      homeCurrency,
      ...(await getAutoRate(localCurrency, homeCurrency)),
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

router.post('/:id/transactions', writeLimiter, async (req, res) => {
  try {
    const { description, amount } = req.body ?? {};

    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'Please enter an amount' });
    }

    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.userData.userId,
    });

    if (!budget) return res.status(404).json({ error: 'Budget not found' });

    budget.transactions.push({
      description,
      amount,
      currency: budget.localCurrency,
      rate: budget.rate,
    });
    await budget.save();
    res.status(201).json(withoutOwner(budget));
  } catch (error) {
    if (hasName(error, 'CastError')) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    if (hasName(error, 'ValidationError')) {
      return res.status(400).json({ error: 'Please check the expense and try again' });
    }
    console.error('Error adding expense:', error);
    res.status(500).json({ error: 'Could not add the expense' });
  }
});

// PATCH
// Changes the currencies, the rate, or both. A number sets the rate by hand,
// and anything else goes back to today's rate.
router.patch('/:id', writeLimiter, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.userData.userId,
    });

    if (!budget) return res.status(404).json({ error: 'Budget not found' });

    const {
      localCurrency = budget.localCurrency,
      homeCurrency = budget.homeCurrency,
      rate,
    } = req.body ?? {};

    if (!isCurrency(localCurrency) || !isCurrency(homeCurrency)) {
      return res.status(400).json({ error: 'Please choose both currencies' });
    }
    if (rate != null && !isRate(rate)) {
      return res.status(400).json({ error: 'Please enter a rate above 0' });
    }

    const isNewLocal = localCurrency !== budget.localCurrency;
    const isNewHome = homeCurrency !== budget.homeCurrency;

    // The amounts already entered are in the old currency
    if (isNewLocal && isCurrency(budget.localCurrency) && budget.transactions.length) {
      return res.status(400).json({
        error: 'The local currency can only be changed before you add expenses',
      });
    }

    budget.set({
      localCurrency,
      homeCurrency,
      ...(rate == null
        ? await getAutoRate(localCurrency, homeCurrency)
        : { rate, rateSource: 'manual', rateUpdatedAt: new Date() }),
    });

    // Saved rates were for the old pair of currencies
    if (isNewLocal || isNewHome) {
      for (const transaction of budget.transactions) transaction.rate = budget.rate;
    }

    await budget.save();
    res.json(withoutOwner(budget));
  } catch (error) {
    if (hasName(error, 'CastError')) {
      return res.status(404).json({ error: 'Budget not found' });
    }
    console.error('Error updating budget:', error);
    res.status(500).json({ error: 'Could not update the budget' });
  }
});

// DELETE
router.delete('/:id/transactions/:transactionId', writeLimiter, async (req, res) => {
  try {
    const { id, transactionId } = req.params;
    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId: req.userData.userId, 'transactions._id': transactionId },
      { $pull: { transactions: { _id: transactionId } } },
      { returnDocument: 'after' }
    );

    if (!budget) return res.status(404).json({ error: 'Expense not found' });
    res.json(withoutOwner(budget));
  } catch (error) {
    if (hasName(error, 'CastError')) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    console.error('Error deleting expense:', error);
    res.status(500).json({ error: 'Could not delete the expense' });
  }
});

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
