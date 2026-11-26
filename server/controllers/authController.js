import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function register(request, response, next) {
  try {
    const { name, email, password } = request.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return response.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 8) {
      return response.status(400).json({ message: 'Password must contain at least 8 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return response.status(409).json({ message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    return response.status(201).json({
      user: publicUser(user),
      token: generateToken(user)
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;

    if (!email?.trim() || !password) {
      return response.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const passwordMatches = user && await bcrypt.compare(password, user.password);

    if (!user || !passwordMatches || !user.isActive) {
      return response.status(401).json({ message: 'Invalid email or password' });
    }

    return response.json({
      user: publicUser(user),
      token: generateToken(user)
    });
  } catch (error) {
    return next(error);
  }
}

export function logout(_request, response) {
  return response.json({ message: 'Logged out successfully' });
}

export function getCurrentUser(request, response) {
  return response.json({ user: publicUser(request.user) });
}