import { Router } from 'express';
import { getLatestResume, uploadResume, uploadResumeFile } from '../controllers/resumeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/latest', getLatestResume);
router.post('/', uploadResumeFile, uploadResume);

export default router;