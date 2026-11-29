import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import petRoutes from './routes/petRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'Shared Pet API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);

export default app;