import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Employee name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: [true, 'Department is required']
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required']
  },
  joiningDate: {
    type: Date,
    required: [true, 'Joining date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  profilePhoto: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Auto-generate employeeId (EMP1001, EMP1002, ...)
employeeSchema.pre('save', async function (next) {
  if (this.isNew && !this.employeeId) {
    try {
      const highestEmp = await mongoose.model('Employee').findOne({}, {}, { sort: { employeeId: -1 } });
      let nextId = 1001;
      if (highestEmp && highestEmp.employeeId) {
        const currentIdStr = highestEmp.employeeId.replace('EMP', '');
        const currentIdNum = parseInt(currentIdStr, 10);
        if (!isNaN(currentIdNum)) {
          nextId = currentIdNum + 1;
        }
      }
      this.employeeId = `EMP${nextId}`;
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;
