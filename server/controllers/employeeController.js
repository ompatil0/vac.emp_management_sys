import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import { logActivity } from '../utils/logger.js';

// @desc    Get all employees with pagination, search, and filtering
// @route   GET /api/employees
// @access  Private
export const getEmployees = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {};

    // Search by Name or Designation
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { designation: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Filter by Department (ObjectId)
    if (req.query.department) {
      query.department = req.query.department;
    }

    // Filter by Status (Active/Inactive)
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Execute query
    const employees = await Employee.find(query)
      .populate('department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Employee.countDocuments(query);

    res.json({
      employees,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalEmployees: total
    });
  } catch (error) {
    console.error('Fetch Employees Error:', error);
    res.status(500).json({ error: 'Server error: Failed to fetch employees.' });
  }
};

// @desc    Get single employee details
// @route   GET /api/employees/:id
// @access  Private
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('department');
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }
    res.json(employee);
  } catch (error) {
    console.error('Fetch Employee By ID Error:', error);
    res.status(500).json({ error: 'Server error: Failed to fetch employee details.' });
  }
};

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Private (Admin Only)
export const createEmployee = async (req, res) => {
  try {
    const { name, email, phone, department, designation, salary, joiningDate, status } = req.body;

    // Check required fields
    if (!name || !email || !phone || !department || !designation || !salary || !joiningDate) {
      return res.status(400).json({ error: 'Please provide all required fields.' });
    }

    // Check duplicate email
    const exists = await Employee.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ error: 'Employee with this email already exists.' });
    }

    let profilePhoto = '';
    if (req.file) {
      profilePhoto = `/uploads/${req.file.filename}`;
    }

    const employee = await Employee.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      department,
      designation: designation.trim(),
      salary: Number(salary),
      joiningDate,
      status: status || 'Active',
      profilePhoto
    });

    await logActivity(req.user.username, `Employee Added: ${employee.name} (${employee.employeeId})`);

    res.status(201).json(employee);
  } catch (error) {
    console.error('Create Employee Error:', error);
    res.status(500).json({ error: `Server error: ${error.message}` });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Admin and Editor Only)
export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, department, designation, salary, joiningDate, status } = req.body;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    // Check email uniqueness if email has changed
    if (email && email.toLowerCase() !== employee.email) {
      const exists = await Employee.findOne({ email: email.toLowerCase() });
      if (exists) {
        return res.status(400).json({ error: 'Another employee with this email already exists.' });
      }
      employee.email = email.trim().toLowerCase();
    }

    // Update other fields
    if (name) employee.name = name.trim();
    if (phone) employee.phone = phone.trim();
    if (department) employee.department = department;
    if (designation) employee.designation = designation.trim();
    if (salary !== undefined) employee.salary = Number(salary);
    if (joiningDate) employee.joiningDate = joiningDate;
    if (status) employee.status = status;

    if (req.file) {
      employee.profilePhoto = `/uploads/${req.file.filename}`;
    }

    await employee.save();

    await logActivity(req.user.username, `Employee Updated: ${employee.name} (${employee.employeeId})`);

    res.json(employee);
  } catch (error) {
    console.error('Update Employee Error:', error);
    res.status(500).json({ error: `Server error: ${error.message}` });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin Only)
export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    // Delete attendance records associated with this employee
    await Attendance.deleteMany({ employee: id });

    // Delete the employee
    await Employee.findByIdAndDelete(id);

    await logActivity(req.user.username, `Employee Deleted: ${employee.name} (${employee.employeeId})`);

    res.json({ message: 'Employee and associated attendance logs successfully deleted.' });
  } catch (error) {
    console.error('Delete Employee Error:', error);
    res.status(500).json({ error: 'Server error: Failed to delete employee.' });
  }
};
