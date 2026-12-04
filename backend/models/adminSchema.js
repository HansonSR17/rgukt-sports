// const mongoose = require('mongoose');
import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  role: {
    type: String,
    required: true,
    enum: ["admin", "admin1", "teacher"], // "admin" = Sports Board Secretary, "admin1" = Campus HOD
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
    default:"" // Campus: RGUKT Nuzvid, RGUKT RK Valley, RGUKT Srikakulam, RGUKT Ongole
  },
  password: { type: String, required: true },
}, { timestamps: true });

export const Admin = mongoose.model('Admin', adminSchema);




