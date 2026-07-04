import express from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply protect middleware to all routes in this file
router.use(protect);

router.route('/')
  .get(getDepartments)
  .post(authorize('Admin'), createDepartment);

router.route('/:id')
  .put(authorize('Admin'), updateDepartment)
  .delete(authorize('Admin'), deleteDepartment);

export default router;
