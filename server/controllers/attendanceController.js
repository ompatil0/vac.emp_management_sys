import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import { logActivity } from '../utils/logger.js';

// @desc    Mark or update attendance for an employee
// @route   POST /api/attendance
// @access  Private (Admin and Editor Only)
export const markAttendance = async (req, res) => {
  try {
    const { employee, date, status, checkIn, checkOut } = req.body;

    if (!employee || !date || !status) {
      return res.status(400).json({ error: 'Employee ID, date, and status are required.' });
    }

    const emp = await Employee.findById(employee);
    if (!emp) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    // Upsert (update if exists, insert if new)
    const attendance = await Attendance.findOneAndUpdate(
      { employee, date },
      {
        status,
        checkIn: checkIn || '',
        checkOut: checkOut || ''
      },
      { new: true, upsert: true }
    ).populate('employee');

    await logActivity(
      req.user.username,
      `Attendance Marked: ${emp.name} (${emp.employeeId}) as ${status} on ${date}`
    );

    res.json(attendance);
  } catch (error) {
    console.error('Mark Attendance Error:', error);
    res.status(500).json({ error: `Server error: ${error.message}` });
  }
};

// @desc    Get attendance for all employees on a specific date
// @route   GET /api/attendance/date/:date
// @access  Private
export const getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params; // "YYYY-MM-DD"

    // Get all active employees
    const employees = await Employee.find({ status: 'Active' }).populate('department');

    // Get all attendance logs for this date
    const logs = await Attendance.find({ date });

    // Create a mapping of employeeId -> attendance details
    const logMap = {};
    logs.forEach((log) => {
      logMap[log.employee.toString()] = log;
    });

    // Merge employee list with attendance logs
    const result = employees.map((emp) => {
      const attendanceRecord = logMap[emp._id.toString()];
      return {
        employee: emp,
        attendance: attendanceRecord || {
          status: 'Not Marked',
          checkIn: '',
          checkOut: ''
        }
      };
    });

    res.json(result);
  } catch (error) {
    console.error('Fetch Daily Attendance Error:', error);
    res.status(500).json({ error: 'Server error: Failed to retrieve daily attendance logs.' });
  }
};

// @desc    Get monthly attendance report for all employees
// @route   GET /api/attendance/report
// @access  Private
export const getAttendanceReport = async (req, res) => {
  try {
    const { month, year } = req.query; // e.g. month=07, year=2026

    if (!month || !year) {
      return res.status(400).json({ error: 'Month and year query parameters are required.' });
    }

    const monthStr = month.padStart(2, '0');
    const prefix = `${year}-${monthStr}`; // Match date starts with "YYYY-MM"

    // Fetch all active employees
    const employees = await Employee.find({ status: 'Active' }).populate('department');

    // Find all attendance records for this month
    const logs = await Attendance.find({
      date: { $regex: `^${prefix}` }
    });

    // Compute stats
    const reportData = employees.map((emp) => {
      const empLogs = logs.filter((log) => log.employee.toString() === emp._id.toString());
      const counts = {
        Present: 0,
        Absent: 0,
        'Half Day': 0,
        Leave: 0
      };

      empLogs.forEach((log) => {
        if (counts[log.status] !== undefined) {
          counts[log.status]++;
        }
      });

      return {
        _id: emp._id,
        employeeId: emp.employeeId,
        name: emp.name,
        department: emp.department ? emp.department.name : 'N/A',
        designation: emp.designation,
        presentCount: counts.Present,
        absentCount: counts.Absent,
        halfDayCount: counts['Half Day'],
        leaveCount: counts.Leave,
        totalDaysMarked: empLogs.length
      };
    });

    res.json(reportData);
  } catch (error) {
    console.error('Fetch Monthly Report Error:', error);
    res.status(500).json({ error: 'Server error: Failed to generate monthly report.' });
  }
};
