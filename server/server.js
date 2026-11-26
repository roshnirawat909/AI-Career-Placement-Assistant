import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

import cors from 'cors';
import express from 'express';
import { connectDatabase, getDatabaseState } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/resumes', resumeRoutes);

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'career-placement-assistant-api',
    database: getDatabaseState(),
    timestamp: new Date().toISOString()
  });
});

app.get('/', (_request, response) => {
  response.json({
    message: 'Welcome to AI Career & Placement Assistant API',
    status: 'success',
    database: getDatabaseState() === 'connected' ? 'connected' : 'disconnected',
    availableEndpoints: [
      '/api/health',
      '/api/auth',
      '/api/profile',
      '/api/resumes'
    ]
  });
});

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
  try {
    const database = await connectDatabase();

    if (database.connected) {
      console.log('MongoDB connection established');
    } else {
      console.log(`MongoDB skipped: ${database.reason}`);
    }
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
  }

  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
}

startServer();
