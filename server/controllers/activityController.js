import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all activity logs
// @route   GET /api/activities
// @access  Private (Admin Only)
export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(100); // Return last 100 logs for performance
    res.json(logs);
  } catch (error) {
    console.error('Fetch Activity Logs Error:', error);
    res.status(500).json({ error: 'Server error: Failed to retrieve activity logs.' });
  }
};
