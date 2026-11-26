import Profile from '../models/Profile.js';
import { calculateProfileCompletion, editableProfileFields } from '../utils/profileCompletion.js';

function profileResponse(request, profile) {
  return {
    user: {
      id: request.user._id,
      name: request.user.name,
      email: request.user.email,
      role: request.user.role
    },
    profile
  };
}

export async function getProfile(request, response, next) {
  try {
    const profile = await Profile.findOne({ userId: request.user._id }).lean();
    return response.json(profileResponse(request, profile));
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(request, response, next) {
  try {
    const updates = {};

    for (const field of editableProfileFields) {
      if (request.body[field] !== undefined) {
        updates[field] = request.body[field];
      }
    }

    if (updates.graduationYear !== undefined) {
      const graduationYear = Number(updates.graduationYear);
      if (!Number.isInteger(graduationYear) || graduationYear < 2000 || graduationYear > 2100) {
        return response.status(400).json({ message: 'Graduation year must be between 2000 and 2100' });
      }
      updates.graduationYear = graduationYear;
    }

    const profile = await Profile.findOne({ userId: request.user._id }) || new Profile({
      userId: request.user._id
    });

    Object.assign(profile, updates);
    profile.profileCompletion = calculateProfileCompletion(profile);
    await profile.save();

    return response.json(profileResponse(request, profile.toObject()));
  } catch (error) {
    return next(error);
  }
}

export async function getProfileCompletion(request, response, next) {
  try {
    const profile = await Profile.findOne({ userId: request.user._id }).lean();
    return response.json({
      completion: profile?.profileCompletion || 0,
      profileExists: Boolean(profile)
    });
  } catch (error) {
    return next(error);
  }
}