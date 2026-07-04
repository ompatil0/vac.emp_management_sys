import express from 'express';
import { getActivityLogs } from '../controllers/activityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('Admin'), getActivityLogs);

export default router;
