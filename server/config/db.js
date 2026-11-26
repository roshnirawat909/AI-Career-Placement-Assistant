import mongoose from 'mongoose';

export async function connectDatabase() {
  const mongoUri = process.env.MONGODBATLAS_URL || process.env.MONGO_URI;

  if (!mongoUri) {
    return {
      connected: false,
      reason: 'MONGODBATLAS_URL or MONGO_URI is not configured'
    };
  }

  await mongoose.connect(mongoUri);
  return { connected: true };
}

export function getDatabaseState() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] || 'unknown';
}