import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String, // Store URL or path of the image
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      min: 1900, // Optional: prevent invalid years
      max: new Date().getFullYear(), // Optional: prevent future years
    },
  },
  { timestamps: true }
);

export const Achievement = mongoose.model("Achievement", achievementSchema);
