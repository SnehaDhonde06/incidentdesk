import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json()); // lets us read JSON request bodies
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'IncidentDesk API running' }));
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);      // keep these two LAST
app.use(errorHandler);

export default app;