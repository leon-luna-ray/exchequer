import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const transactionSchema = new Schema({
  createdAt: { type: Date, default: Date.now },
  description: String,
  amount: Number,
  currency: String,
});

const budgetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500 },
  // Budgets made before this was saved don't have one
  amount: { type: Number, min: 0, max: 1e12 },
  localCurrency: { type: String, trim: true, maxlength: 20 },
  transactions: [transactionSchema],
});

export default model('Budget', budgetSchema);
