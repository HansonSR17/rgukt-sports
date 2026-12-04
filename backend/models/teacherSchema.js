// const mongoose = require('mongoose');
import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  role: {
    type: String,
    required: true,
    enum: ["teacher"],
    default: "teacher",
  },
  profilePhoto: {
    type: String,
    default: ""
  },
  specialization:{
    type:String,
    default:""
  },
  college:{
    type:String,
    default:""
  }
}, { timestamps: true });

export const Teacher = mongoose.model('Teacher', teacherSchema);




