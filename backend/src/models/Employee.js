import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    gender: { type: String, required: true },
    designation: { type: String, required: true, trim: true },
    salary: { type: Number, required: true },
    department: { type: String, required: true, trim: true },
    employee_photo: { type: String, required: true },
    date_of_joining: { type: Date, required: true }
  },
  { timestamps: true }
);

export const Employee = mongoose.model('Employee', employeeSchema);
