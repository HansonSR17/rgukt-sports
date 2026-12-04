// routes/imageRoutes.js
import express from "express";
import { addImage, deleteImage, getImages, getImagesBySport, getImagesForSports } from "../controllers/imageController.js";
import { singleUpload } from "../middlewares/multer.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";


const router = express.Router();

router.route("/upload").post(singleUpload,isAuthenticated,addImage);
router.route("/").get( getImages);
router.route("/sports-images").get(getImagesForSports)
router.route("/delete/:id").delete(isAuthenticated,deleteImage);
router.route("/:sport").get(getImagesBySport);




export default router;
