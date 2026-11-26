import { Router } from 'express';
import {
  getProfile,
  getProfileCompletion,
  updateProfile
} from '../controllers/profileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', getProfile);
router.put('/', updateProfile);
router.get('/completion', getProfileCompletion);

export default router;