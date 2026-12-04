// models/imageSchema.js
import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    image: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      required: true,
    },
    sport:{
      type:String,
      default:"",
    }
  },
  { timestamps: true }
);

export default mongoose.model("Image", imageSchema);
