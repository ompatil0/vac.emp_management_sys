import Department from '../models/Department.js';
import Employee from '../models/Employee.js';
import { logActivity } from '../utils/logger.js';

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    console.error('Fetch Departments Error:', error);
    res.status(500).json({ error: 'Server error: Failed to fetch departments.' });
  }
};

// @desc    Create a new department
// @route   POST /api/departments
// @access  Private (Admin Only)
export const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Department name is required.' });
    }

    const exists = await Department.findOne({ name: name.trim() });
    if (exists) {
      return res.status(400).json({ error: 'Department already exists.' });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description ? description.trim() : ''
    });

    await logActivity(req.user.username, `Department Added: ${department.name}`);

    res.status(201).json(department);
  } catch (error) {
    console.error('Create Department Error:', error);
    res.status(500).json({ error: 'Server error: Failed to create department.' });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private (Admin Only)
export const updateDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { id } = req.params;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Department name is required.' });
    }

    // Check if name is taken by another department
    const exists = await Department.findOne({ name: name.trim(), _id: { $ne: id } });
    if (exists) {
      return res.status(400).json({ error: 'Another department already has this name.' });
    }

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ error: 'Department not found.' });
    }

    const oldName = department.name;
    department.name = name.trim();
    department.description = description ? description.trim() : '';
    await department.save();

    await logActivity(req.user.username, `Department Updated: ${oldName} -> ${department.name}`);

    res.json(department);
  } catch (error) {
    console.error('Update Department Error:', error);
    res.status(500).json({ error: 'Server error: Failed to update department.' });
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private (Admin Only)
export const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ error: 'Department not found.' });
    }

    // Block deletion if employees are still assigned to this department
    const employeeCount = await Employee.countDocuments({ department: id });
    if (employeeCount > 0) {
      return res.status(400).json({
        error: `Cannot delete department. There are ${employeeCount} employee(s) currently assigned to it.`
      });
    }

    await Department.findByIdAndDelete(id);

    await logActivity(req.user.username, `Department Deleted: ${department.name}`);

    res.json({ message: 'Department successfully deleted.' });
  } catch (error) {
    console.error('Delete Department Error:', error);
    res.status(500).json({ error: 'Server error: Failed to delete department.' });
  }
};
