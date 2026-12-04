// import { Achievement } from "../models/achievementSchema.js";
import { Achievement } from "../models/achievementsSchema.js";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

export const createAchievement = async (req, res) => {
  try {
    const { title, description, year } = req.body;
    const file = req.file;

    // Validate required fields
    if (!title || !year || !file) {
      return res.status(400).json({ message: "Title, position, and photo are required" });
    }

    // Convert and upload to Cloudinary
    const fileUri = getDataUri(file);
    const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
    const photoURL = cloudResponse.secure_url;

    // Save to DB
    const achievement = await Achievement.create({
      title,
      description,
      year,
      image: photoURL,
    });

    res.status(201).json({
      message: "Achievement created successfully",
      achievement,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find().sort({ createdAt: -1 }); // latest first
    res.status(200).json({ achievements });
  } catch (error) {
    res.status(500).json({
      message: "Server error while fetching achievements",
      error: error.message,
    });
  }
};

export const deleteAchievement = async (req, res) => {
  try {
    const { id } = req.params;

    const achievement = await Achievement.findById(id);
    if (!achievement) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    await achievement.deleteOne();

    res.status(200).json({ message: "Achievement deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
