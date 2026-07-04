import express from 'express';
import {
  markAttendance,
  getAttendanceByDate,
  getAttendanceReport
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('Admin', 'Editor'), markAttendance);
router.get('/date/:date', getAttendanceByDate);
router.get('/report', getAttendanceReport);

export default router;
