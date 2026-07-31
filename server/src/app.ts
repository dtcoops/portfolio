import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import projectRoutes from './routes/projects';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? [] }));
app.use(express.json());

app.use('/api/projects', projectRoutes);
app.use('/api/admin', adminRoutes);

export default app;