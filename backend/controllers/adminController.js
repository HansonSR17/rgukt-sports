
import { Admin } from "../models/adminSchema.js"; // your admin model
import { Teacher } from "../models/teacherSchema.js";
import { StudentVerify as AdminVerify } from '../models/studentVerifySchema.js'; // reuse the schema
import dotenv from "dotenv";
import { sendEmail } from '../utils/sendEmail.js';
dotenv.config();


import bcrypt from 'bcryptjs'

import jwt from 'jsonwebtoken';

import getDataUri from "../utils/datauri.js"


import cloudinary from "../utils/cloudinary.js";







const generateRandomOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateAdminOTP = async (req, res) => {
  try {
    const { email, fullName } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({
        message: 'Admin already exists',
        success: false,
      });
    }

    const otp = generateRandomOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await AdminVerify.findOneAndUpdate(
      { email },
      { email, fullName, otp, otpExpiry },
      { upsert: true, new: true }
    );

    await sendEmail({
      to: email,
      subject: 'Your OTP for Admin Registration',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #006;">Admin Portal Verification</h2>
          <p>Dear ${fullName},</p>
          <p>Your OTP for admin registration is:</p>
          <h1 style="font-size: 2.5rem; color: #006;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: 'OTP sent to admin email.',
    });

  } catch (err) {
    console.error("Generate Admin OTP Error:", err);
    res.status(500).json({
      message: 'Failed to send OTP',
      error: err.message,
    });
  }
};


export const verifyAdminOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const adminVerify = await AdminVerify.findOne({ email });

    if (!adminVerify || !adminVerify.otp) {
      return res.status(400).json({
        message: 'OTP not found or expired',
        success: false,
      });
    }

    if (adminVerify.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP',
        success: false,
      });
    }

    if (adminVerify.otpExpiry < new Date()) {
      return res.status(400).json({
        message: 'OTP has expired',
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
    });

  } catch (err) {
    console.error("Verify Admin OTP Error:", err);
    res.status(500).json({
      message: 'Failed to verify OTP',
      error: err.message,
    });
  }
};

export const resendAdminOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const adminVerify = await AdminVerify.findOne({ email });
    if (!adminVerify) {
      return res.status(400).json({
        message: 'Email not found for OTP resend',
        success: false,
      });
    }

    const otp = generateRandomOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    adminVerify.otp = otp;
    adminVerify.otpExpiry = otpExpiry;
    await adminVerify.save();

    await sendEmail({
      to: email,
      subject: 'Your New Admin OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #006;">New OTP for Admin</h2>
          <p>Your new OTP is:</p>
          <h1 style="font-size: 2.5rem; color: #006;">${otp}</h1>
          <p>Valid for 10 minutes.</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: 'New OTP sent to admin email',
    });

  } catch (err) {
    console.error("Resend Admin OTP Error:", err);
    res.status(500).json({
      message: 'Failed to resend OTP',
      error: err.message,
    });
  }
};


export const seedDefaultAdmins = async () => {
  try {
    const defaultAccounts = [
      {
        fullName: "Sports Board Secretary",
        email: "secretary@rgukt.ac.in",
        role: "admin",
        college: "RGUKT Main Board",
        specialization: "Overall Head - RGUKT Sports Board",
        password: "admin123",
      },
      {
        fullName: "Dr. Nuzvid HOD",
        email: "hod.nuzvid@rgukt.ac.in",
        role: "admin1",
        college: "RGUKT Nuzvid",
        specialization: "HOD - Physical Education (Nuzvid)",
        password: "hod123",
      },
      {
        fullName: "Dr. RK Valley HOD",
        email: "hod.rkvalley@rgukt.ac.in",
        role: "admin1",
        college: "RGUKT RK Valley",
        specialization: "HOD - Physical Education (RK Valley)",
        password: "hod123",
      },
      {
        fullName: "Dr. Srikakulam HOD",
        email: "hod.sklm@rgukt.ac.in",
        role: "admin1",
        college: "RGUKT Srikakulam",
        specialization: "HOD - Physical Education (Srikakulam)",
        password: "hod123",
      },
      {
        fullName: "Dr. Ongole HOD",
        email: "hod.ongole@rgukt.ac.in",
        role: "admin1",
        college: "RGUKT Ongole",
        specialization: "HOD - Physical Education (Ongole)",
        password: "hod123",
      },
    ];

    for (const acc of defaultAccounts) {
      const exists = await Admin.findOne({ email: acc.email });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(acc.password, 10);
        await Admin.create({
          fullName: acc.fullName,
          email: acc.email,
          role: acc.role,
          college: acc.college,
          specialization: acc.specialization,
          password: hashedPassword,
        });
        console.log(`[Seed] Created ${acc.role.toUpperCase()} account: ${acc.email} (${acc.college})`);
      }
    }
  } catch (error) {
    console.error("[Seed Error] Failed to seed default accounts:", error.message);
  }
};

export const registerAdmin = async (req, res) => {
  try {
    const { fullName, email, role, password, specialization, college, adminSecret } = req.body;

    // Security Check: Ensure admin creation is authorized
    if (adminSecret !== "RGUKT_SPORTS_ADMIN_SECRET") {
      return res.status(403).json({
        message: "Unauthorized admin registration. Valid Secret Key required.",
        success: false,
      });
    }

    const file = req.file;
    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) return res.status(400).json({ message: 'User already exists', success: false });

    let profilePhotoUrl = "";
    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      profilePhotoUrl = cloudResponse.secure_url;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = new Admin({
      fullName,
      email,
      role: role || "admin1",
      college: college || "",
      specialization,
      profilePhoto: profilePhotoUrl,
      password: hashedPassword,
    });

    await newAdmin.save();

    res.status(201).json({
      message: `${role === 'admin' ? 'Secretary' : 'HOD'} registered successfully`,
      success: true
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


export const addFaculty = async (req, res) => {
  try {
    const { fullName, specialization, college } = req.body;
    const role = "teacher";
    const file = req.file;

    let profilePhotoUrl = "";
    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      profilePhotoUrl = cloudResponse.secure_url;
    }

    // Assign faculty to campus (from request body or default to logged in user's college)
    let assignedCollege = college || "";
    if (!assignedCollege && req.id) {
      const callerAdmin = await Admin.findById(req.id);
      if (callerAdmin) {
        assignedCollege = callerAdmin.college || "";
      }
    }

    const newTeacher = new Teacher({
      fullName,
      role,
      specialization,
      college: assignedCollege,
      profilePhoto: profilePhotoUrl,
    });

    await newTeacher.save();

    res.status(201).json({
      message: 'Faculty member added successfully',
      success: true,
      teacher: newTeacher,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


export const getAllTeachers = async (req, res) => {
  try {
    const admins = await Teacher.find();

    if (!admins || admins.length === 0) {
      return res.status(404).json({ success: false, message: "No admins found" });
    }

    return res.status(200).json({
      success: true,
      message: "Admins found",
      teachers: admins,
    });

  } catch (error) {
    console.error("Error fetching admins:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


export const deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;

    const teacher = await Teacher.findByIdAndDelete(id);

    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    return res.json({ success: true, message: "Teacher deleted successfully" });
  } catch (error) {
    console.error("Error deleting teacher:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};


export const updateAdmin = async (req, res) => {
  try {
    const { fullName, email, password, specialization, college } = req.body;
    const file = req.file;
    const adminId = req.id; // assuming authentication middleware sets req.user

    let admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found', success: false });
    }

    // Update profile photo if new file is provided
    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      admin.profilePhoto = cloudResponse.secure_url;
    }

    // Update fields if provided
    if (fullName) admin.fullName = fullName;
    if (email) admin.email = email;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      admin.password = hashedPassword;
    }
    if (specialization) admin.specialization = specialization;
    if (college) admin.college = college;

    await admin.save();
    // Remove from verification table
    await AdminVerify.deleteMany({ email });

    res.status(200).json({
      message: 'Admin updated successfully',
      success: true,
      admin,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};




export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    let admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: 'Enter a valid User', success: false });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials', success: false });

    //creating jwt token
    const token = jwt.sign({ id: admin._id }, process.env.SECRET_KEY, { expiresIn: '1d' });
    const adminData = {
      _id: admin._id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
      college: admin.college || "",
      profilePhoto: admin.profilePhoto,
      specialization: admin.specialization
    };
    return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'strict' }).json({
      message: `Welcome back ${admin.fullName}`,
      admin: adminData,
      success: true
    });


  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    return res.status(200).cookie("token", "", { maxAge: 0 }).json({
      message: "Logged out successfully.",
      success: true
    })
  } catch (error) {
    console.log(error);
  }
}


export const reLoginAdmin = async (req, res) => {
  try {
    const admin = await Admin.findById(req.id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found", success: false });
    }

    // ✅ Reissue new token for 1 more day
    const token = jwt.sign({ id: admin._id }, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    res
      .cookie("token", token, {
        maxAge: 1 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "strict",
      })
      .status(200)
      .json({ admin, success: true, message: "Successfull token regenerated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error", success: false });
  }
};
export const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find();

    if (!admins || admins.length === 0) {
      return res.status(404).json({ success: false, message: "No admins found" });
    }

    return res.status(200).json({
      success: true,
      message: "Admins found",
      admins,
    });

  } catch (error) {
    console.error("Error fetching admins:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};



