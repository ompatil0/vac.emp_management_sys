import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File Filter for Images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Error handling wrapper for Multer file uploads
const uploadSinglePhoto = (req, res, next) => {
  const uploadMiddleware = upload.single('profilePhoto');
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

// Apply protect middleware to all routes in this file
router.use(protect);

router.route('/')
  .get(getEmployees)
  .post(authorize('Admin'), uploadSinglePhoto, createEmployee);

router.route('/:id')
  .get(getEmployeeById)
  .put(authorize('Admin', 'Editor'), uploadSinglePhoto, updateEmployee)
  .delete(authorize('Admin'), deleteEmployee);

export default router;
