import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Attendance from '../models/Attendance.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get dashboard metrics and charts data
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // 1. General counts
    const totalEmployees = await Employee.countDocuments();
    const activeEmployees = await Employee.countDocuments({ status: 'Active' });
    const totalDepartments = await Department.countDocuments();

    // 2. Today's attendance counts
    const presentToday = await Attendance.countDocuments({ date: today, status: 'Present' });
    const absentToday = await Attendance.countDocuments({ date: today, status: 'Absent' });
    const halfDayToday = await Attendance.countDocuments({ date: today, status: 'Half Day' });
    const leaveToday = await Attendance.countDocuments({ date: today, status: 'Leave' });

    // 3. Recent activity logs (limit to 6)
    const recentActivities = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(6);

    // 4. Department employee distribution stats
    const departments = await Department.find();
    const activeEmpList = await Employee.find({ status: 'Active' });
    const departmentMap = {};

    departments.forEach((dept) => {
      departmentMap[dept._id.toString()] = {
        name: dept.name,
        count: 0
      };
    });

    activeEmpList.forEach((emp) => {
      if (emp.department && departmentMap[emp.department.toString()]) {
        departmentMap[emp.department.toString()].count++;
      }
    });

    const departmentStats = Object.values(departmentMap);

    // 5. Weekly attendance trends (Last 7 Days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d.toISOString().split('T')[0]);
    }

    const weeklyLogs = await Attendance.find({ date: { $in: last7Days } });
    const weeklyTrends = last7Days.map((date) => {
      const dayLogs = weeklyLogs.filter((log) => log.date === date);
      const present = dayLogs.filter((log) => log.status === 'Present').length;
      const absent = dayLogs.filter((log) => log.status === 'Absent').length;
      const halfDay = dayLogs.filter((log) => log.status === 'Half Day').length;
      const leave = dayLogs.filter((log) => log.status === 'Leave').length;

      // Extract day name (e.g. Mon, Tue)
      const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });

      return {
        date,
        dayName,
        present,
        absent,
        halfDay,
        leave
      };
    });

    res.json({
      counts: {
        totalEmployees,
        activeEmployees,
        totalDepartments,
        presentToday,
        absentToday,
        halfDayToday,
        leaveToday
      },
      recentActivities,
      departmentStats,
      weeklyTrends
    });
  } catch (error) {
    console.error('Fetch Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Server error: Failed to fetch dashboard statistics.' });
  }
};
