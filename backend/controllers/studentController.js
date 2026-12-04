import { Student } from '../models/studentSchema.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";
import { StudentVerify } from '../models/studentVerifySchema.js';
import dotenv from "dotenv";
dotenv.config({});
import crypto from "crypto";
import { sendEmail } from '../utils/sendEmail.js';

// Generate random OTP
const generateRandomOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateOTP = async (req, res) => {
  try {
    const { email, fullName } = req.body;

    // Check if user already exists in Student collection
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        message: 'User already exists',
        success: false
      });
    }

    const otp = generateRandomOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Upsert into StudentVerify
    await StudentVerify.findOneAndUpdate(
      { email },
      { email, fullName, otp, otpExpiry },
      { upsert: true, new: true }
    );

    // Send email with OTP
    await sendEmail({
      to: email,
      subject: 'Your OTP for Registration',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #900;">Welcome to Sports Registration</h2>
          <p>Dear ${fullName},</p>
          <p>Your OTP for registration is:</p>
          <h1 style="font-size: 2.5rem; letter-spacing: 0.5rem; color: #900;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="font-size: 0.8rem; color: #777;">Sports Registration Team</p>
        </div>
      `
    });

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email'
    });

  } catch (err) {
    console.error("Generate OTP Error:", err);
    res.status(500).json({
      message: 'Failed to generate OTP',
      error: err.message
    });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const studentVerify = await StudentVerify.findOne({ email });

    if (!studentVerify || !studentVerify.otp) {
      return res.status(400).json({
        message: 'OTP not found or expired',
        success: false
      });
    }

    if (studentVerify.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP',
        success: false
      });
    }

    if (studentVerify.otpExpiry < new Date()) {
      return res.status(400).json({
        message: 'OTP has expired',
        success: false
      });
    }


    res.status(200).json({
      success: true,
      message: 'OTP verified successfully'
    });

  } catch (err) {
    console.error("Verify OTP Error:", err);
    res.status(500).json({
      message: 'Failed to verify OTP',
      error: err.message
    });
  }
};

export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const studentVerify = await StudentVerify.findOne({ email });
    if (!studentVerify) {
      return res.status(400).json({
        message: 'Email not found',
        success: false
      });
    }

    const otp = generateRandomOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    studentVerify.otp = otp;
    studentVerify.otpExpiry = otpExpiry;
    await studentVerify.save();

    await sendEmail({
      to: email,
      subject: 'Your New OTP for Registration',
      html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #900;">New OTP for Registration</h2>
          <p>Your new OTP is:</p>
          <h1 style="font-size: 2.5rem; letter-spacing: 0.5rem; color: #900;">${otp}</h1>
          <p>This OTP is valid for 10 minutes.</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          <p style="font-size: 0.8rem; color: #777;">Sports Registration Team</p>
        </div>`
    });

    res.status(200).json({
      success: true,
      message: 'New OTP sent to your email'
    });

  } catch (err) {
    console.error("Resend OTP Error:", err);
    res.status(500).json({
      message: 'Failed to resend OTP',
      error: err.message
    });
  }
};


export const registerStudent = async (req, res) => {
  try {
    const { fullName, email, collegeId, sport, phone, password } = req.body;
    const file = req.file;

    // Check verification
    const studentVerify = await StudentVerify.findOne({ email });
    if (!studentVerify || !studentVerify.otp) {
      return res.status(400).json({
        message: 'Please complete OTP verification first',
        success: false
      });
    }

    // Upload photo
    let profilePhoto = '';
    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      profilePhoto = cloudResponse.secure_url;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStudent = new Student({
      fullName,
      email,
      collegeId,
      sport,
      phone,
      password: hashedPassword,
      profilePhoto,
      isVerified: true
    });

    await newStudent.save();

    // Remove from verification table
    await StudentVerify.deleteMany({ email });


    res.status(201).json({
      message: 'User registered successfully',
      success: true
    });

  } catch (err) {
    console.error("Registration Error:", err);
    res.status(500).json({
      message: 'Server error',
      error: err.message
    });
  }
};
// Delete a StudentVerify entry if verification is abandoned
export const deleteStudentVerify = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    await StudentVerify.deleteOne({ email });
    res.status(200).json({ message: "Temporary verification deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete verification", error: err.message });
  }
};
export const checkStudentVerification = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const verifyEntry = await StudentVerify.findOne({ email });

    if (!verifyEntry) {
      return res.status(404).json({ message: "Verification not found" });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Error checking verification", error: err.message });
  }
};




// ... keep your existing loginStudent and logoutStudent functions


export const loginStudent = async (req, res) => {
  const { email, password } = req.body;

  try {
    let student = await Student.findOne({ email });
    if (!student) return res.status(400).json({ message: 'Enter a valid User', success: false });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials', success: false });

    //creating jwt token
    const token = jwt.sign({ id: student._id }, process.env.SECRET_KEY, { expiresIn: '1d' });
    student = {
      _id: student._id,
      fullName: student.fullName,
      email: student.email,
      role: student.role,
      phone: student.phone,
      profilePhoto: student.profilePhoto,
      collegeId: student.collegeId,
      sport: student.sport
    }
    return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'strict' }).json({
      message: `Welcome back ${student.fullName}`,
      student,
      success: true
    })


  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found." });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    student.resetPasswordToken = hashedToken;
    student.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 mins

    await student.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;
    const message = `
      <p>Hello ${student.fullName},</p>
      <p>You requested to reset your password. Click the link below:</p>
      <a href="${resetUrl}" target="_blank">Reset Password</a>
      <p>This link will expire in 15 minutes.</p>
    `;

    await sendEmail({
      to: student.email,
      subject: "Password Reset Request",
      html: message,
    });

    res.status(200).json({ success: true, message: "Reset link sent to your email." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error sending email." });
  }
};

export const resetPassword = async (req, res) => {
  const { password } = req.body;
  const token = req.params.token;

  try {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const student = await Student.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!student) {
      return res.status(400).json({ success: false, message: "Invalid or expired token." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    student.password = hashedPassword;
    student.resetPasswordToken = undefined;
    student.resetPasswordExpire = undefined;

    await student.save();

    res.status(200).json({ success: true, message: "Password reset successful." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not reset password." });
  }
};


export const logoutStudent = async (req, res) => {
  try {
    return res.status(200).cookie("token", "", { maxAge: 0 }).json({
      message: "Logged out successfully.",
      success: true
    })
  } catch (error) {
    console.log(error);
  }
}

export const updateStudent = async (req, res) => {
  try {
    const { fullName, phone, sport } = req.body;
    const file = req.file;

    // Validate sport
    const allowedSports = [
      "fencing", "volleyball", "basketball", "softball", "yoga",
      "archery", "badminton", "football", "cricket", "kabaddi"
    ];
    if (sport && !allowedSports.includes(sport)) {
      return res.status(400).json({ message: "Invalid sport value." });
    }

    let profilePhoto;

    // Upload new photo if provided
    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      profilePhoto = cloudResponse.secure_url;
    }

    // Find and update student
    const updatedStudent = await Student.findByIdAndUpdate(
      req.id,
      {
        ...(fullName && { fullName }),
        ...(phone && { phone }),
        ...(sport && { sport }),
        ...(profilePhoto && { profilePhoto }),
      },
      { new: true, runValidators: true }
    );
    const student = {
      _id: updatedStudent._id,
      fullName: updatedStudent.fullName,
      email: updatedStudent.email,
      role: updatedStudent.role,
      phone: updatedStudent.phone,
      profilePhoto: updatedStudent.profilePhoto,
      collegeId: updatedStudent.collegeId,
      sport: updatedStudent.sport
    }

    if (!updatedStudent) {
      return res.status(404).json({ message: "Student not found", success: false });
    }

    res.status(200).json({
      message: "Student profile updated successfully.",
      student,
      success: true,
    });
  } catch (error) {
    console.error("Update Student Error:", error);
    res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

export const reLoginStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.id).select('-password');
    if (!student) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    // ✅ Re-issue token with fresh expiry
    const token = jwt.sign({ id: student._id }, process.env.SECRET_KEY, { expiresIn: '1d' });

    res
      .cookie("token", token, {
        maxAge: 1 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'strict',
      })
      .status(200)
      .json({
        student,
        success: true,
        message: "The token is regenerated",
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error", success: false });
  }
};

export const Stt = async (req, res) => {
  try {
    const student = await Student.find();
    res.status(201).json({
      student
    })
  } catch (error) {

  }
}





