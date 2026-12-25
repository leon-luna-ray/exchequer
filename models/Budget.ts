import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const transactionSchema = new Schema({
  createdAt: { type: Date, default: Date.now },
  description: { type: String, required: true, trim: true, maxlength: 100 },
  // In the budget's local currency
  amount: { type: Number, required: true, min: 0.001, max: 1e12 },
  currency: String,
  // The budget's rate when this was added, so later changes don't rewrite it
  rate: Number,
});

const budgetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500 },
  // Budgets made before this was saved don't have one
  amount: { type: Number, min: 0, max: 1e12 },
  // Older budgets can have any text here, such as "pesos"
  localCurrency: { type: String, trim: true, maxlength: 20 },
  homeCurrency: String,
  // How much 1 unit of the local currency is worth in the home currency
  rate: Number,
  rateSource: { type: String, enum: ['auto', 'manual'] },
  rateUpdatedAt: Date,
  transactions: [transactionSchema],
});

export default model('Budget', budgetSchema);
