import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  user: {
    type: String, // Storing username or email of the actor
    required: true
  },
  action: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
