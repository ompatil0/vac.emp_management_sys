import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: [true, 'Employee reference is required']
  },
  date: {
    type: String, // Store as "YYYY-MM-DD" for simple date comparisons
    required: [true, 'Date is required']
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Half Day', 'Leave'],
    required: [true, 'Attendance status is required']
  },
  checkIn: {
    type: String, // e.g. "09:00"
    default: ''
  },
  checkOut: {
    type: String, // e.g. "17:00"
    default: ''
  }
}, { timestamps: true });

// Prevent duplicate attendance entries for the same employee on the same date
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
