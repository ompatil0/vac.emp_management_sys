import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async (user, action) => {
  try {
    const actor = user || 'System';
    await ActivityLog.create({
      user: actor,
      action: action
    });
  } catch (error) {
    console.error('Error logging activity:', error.message);
  }
};
