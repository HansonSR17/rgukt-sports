import { singleUpload } from "../middlewares/multer.js";
import express from 'express';
import { Admin } from "../models/adminSchema.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import {registerAdmin,loginAdmin,logoutAdmin, reLoginAdmin, getAllAdmins, updateAdmin, generateAdminOTP, verifyAdminOTP, resendAdminOTP, addFaculty, getAllTeachers, deleteTeacher} from '../controllers/adminController.js'

const router=express.Router();
router.route("/register").post(singleUpload,registerAdmin);
router.route("/login").post(loginAdmin);
router.route("/logout").get(logoutAdmin);
router.route("/updateAdmin").put(isAuthenticated,singleUpload,updateAdmin);
router.route("/add-faculty").post(isAuthenticated,singleUpload,addFaculty);
router.route("/get-teachers").get(getAllTeachers);
router.route("/delete/:id").delete(isAuthenticated,deleteTeacher);

router.route('/generate-otp').post(isAuthenticated,generateAdminOTP);
router.route('/verify-otp').post(isAuthenticated,verifyAdminOTP);
router.route('/resend-otp').post(isAuthenticated,resendAdminOTP);


router.get("/validate-token", isAuthenticated, reLoginAdmin);

router.route("/get").get(getAllAdmins);




export default router