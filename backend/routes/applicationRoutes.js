// import { singleUpload } from "../middlewares/multer.js";
// import express from 'express';
// import isAuthenticated from "../middlewares/isAuthenticated.js"
// import { createApplication } from "../controllers/applicationController.js";
// const router=express.Router();
// router.route("/:id/apply").post(isAuthenticated,createApplication);





// export default router

import express from "express";
import { createApplication,getAcceptedApplicationsByCollegeId,getApplicationsByEvent, getApplicationsByEventAndHandleHOD, 
   updateApplicationStatusAndCertify, updateHandleHOD } from "../controllers/applicationController.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import multer from "multer";
import { applicationUpload } from "../middlewares/multer.js";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.route("/:id/apply").post(
  isAuthenticated,applicationUpload,
  createApplication
);
router.route("/:id/applications").get(isAuthenticated,getApplicationsByEvent);
router.route("/:id/handleChange").get(isAuthenticated,updateHandleHOD);

router.route("/:id/applications/handleHOD").get(isAuthenticated, getApplicationsByEventAndHandleHOD);
router.route("/:id/applications/handleHod").get(isAuthenticated, getApplicationsByEventAndHandleHOD);
router.route("/:id/status").put(isAuthenticated, updateApplicationStatusAndCertify);

router.route("/accepted-events").post(isAuthenticated,getAcceptedApplicationsByCollegeId);

export default router;
