import { singleUpload } from "../middlewares/multer.js";
import express from 'express';
import { Student } from "../models/studentSchema.js";
import jwt from 'jsonwebtoken';
import { 
  registerStudent,
  loginStudent,
  logoutStudent,
  generateOTP,
  verifyOTP,
  resendOTP,
  deleteStudentVerify,
  checkStudentVerification,
  forgotPassword,
  resetPassword,
  updateStudent,
  Stt,
  reLoginStudent
} from '../controllers/studentController.js';
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.route("/generate-otp").post(generateOTP);
router.route("/verify-otp").post(verifyOTP);
router.route("/resend-otp").post(resendOTP);
router.post('/delete-verification', deleteStudentVerify);
router.get('/check-verification', checkStudentVerification);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

router.route("/register").post(singleUpload, registerStudent);
router.route("/login").post(loginStudent);
router.route("/logout").get(isAuthenticated,logoutStudent);

router.route("/update-profile").put(isAuthenticated,singleUpload,updateStudent);


router.get('/validate-token', isAuthenticated, reLoginStudent);


//for testing
router.route("/all").get(Stt);




export default router;