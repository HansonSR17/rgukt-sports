// models/student.js
import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  phone: { type: String, required: true },
  collegeId: { type: String, required: true, unique: true },
  sport: {
    type: String,
    required: true,
    enum: ["fencing", "volleyball", "basketball", "softball", "yoga", "archery", "badminton", "football", "cricket", "kabaddi"]
  },
  role: {
    type: String,
    required: true,
    enum: ["student", "admin"],
    default: "student"
  },
  profilePhoto: { type: String, default: "" },
  password: { type: String, required: true },
  resetPasswordToken: {
    type: String,
  },
  resetPasswordExpire: {
    type: Date,
  },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

export const Student = mongoose.model('Student', studentSchema);
