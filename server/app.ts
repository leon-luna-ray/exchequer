import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import authRoutes from './routes/auth.ts';
import budgetRoutes from './routes/budget.ts';

// Kept apart from index.ts so tests can use the app without starting a server
const app = express();
const clientDist = path.resolve(import.meta.dirname, '../client/dist');

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/budget', budgetRoutes);

// Static
app.use(express.static(clientDist));
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

export default app;
