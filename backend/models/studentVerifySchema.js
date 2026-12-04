// models/studentVerifySchema.js

import mongoose from 'mongoose';

const studentVerifySchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    // unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  otp: {
    type: String,
  },
  otpExpiry: {
    type: Date,
  }
}, { timestamps: true });

export const StudentVerify = mongoose.model('StudentVerify', studentVerifySchema);
