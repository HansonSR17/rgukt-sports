import { singleUpload } from "../middlewares/multer.js";
import express from 'express';
import isAuthenticated from "../middlewares/isAuthenticated.js"
import { createEvent,getAllEvents, getAllEventsBySport } from "../controllers/eventController.js";
const router=express.Router();
router.route("/post").post(isAuthenticated,createEvent);
router.route("/all").get(isAuthenticated,getAllEvents);
router.route("/:sport").get(getAllEventsBySport); // for sport given 
router.route("/").get(getAllEventsBySport);// for no sport given 




export default router