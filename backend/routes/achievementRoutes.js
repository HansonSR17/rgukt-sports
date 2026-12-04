import express from "express";
import { singleUpload } from "../middlewares/multer.js";
import { createAchievement, deleteAchievement, getAchievements } from "../controllers/achievementController.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();


router.route("/add").post(isAuthenticated,singleUpload,createAchievement);
router.route("/delete/:id").delete(isAuthenticated,deleteAchievement);
router.route("/get").get(getAchievements);

export default router;
