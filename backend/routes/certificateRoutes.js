// routes/certificateRoutes.js
import express from "express";
import {createCertificate, getCertificates, getCertificatesByStudentId } from "../controllers/certificateController.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

router.route("/get").get(isAuthenticated,getCertificates);
router.route("/:studentId").get(isAuthenticated,getCertificatesByStudentId);
router.route("/create-certificate").post(isAuthenticated,createCertificate)


export default router;
