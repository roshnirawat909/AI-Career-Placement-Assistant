import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(request, response, next) {
  try {
    const authorization = request.headers.authorization || '';
    const token = authorization.startsWith('Bearer ')
      ? authorization.slice(7)
      : null;

    if (!token) {
      return response.status(401).json({ message: 'Authentication token is required' });
    }

    if (!process.env.JWT_SECRET) {
      return response.status(500).json({ message: 'JWT_SECRET is not configured' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId);

    if (!user || !user.isActive) {
      return response.status(401).json({ message: 'User account is not available' });
    }

    request.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return response.status(401).json({ message: 'Invalid or expired authentication token' });
    }

    return next(error);
  }
}

export function requireAdmin(request, response, next) {
  if (request.user?.role !== 'admin') {
    return response.status(403).json({ message: 'Admin access is required' });
  }

  return next();
}