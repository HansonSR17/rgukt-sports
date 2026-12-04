// controllers/photoController.js
import Image from "../models/imageSchema.js";
import getDataUri from "../utils/datauri.js";

import cloudinary from "cloudinary";

export const addImage = async (req, res) => {
  try {
    const file = req.file;
    const { description, sport = "" } = req.body; // default sport to empty string

    let image = "";

    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
      image = cloudResponse.secure_url;
    }

    const newImage = new Image({ image, description, sport });
    await newImage.save();

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: newImage
    });
  } catch (error) {
    console.error("Image Upload Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};


export const getImages = async (req, res) => {
  try {
    // Only fetch images where sport is exactly an empty string
    const images = await Image.find({ sport: "" }).sort({ createdAt: -1 });

    res.json({ success: true, images });
  } catch (err) {
    console.error("Image fetch error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch images" });
  }
};

export const getImagesForSports =async (req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    res.json({ success: true, images });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch images" });
  }
};


export const getImagesBySport = async (req, res) => {
  try {
    const { sport } = req.params;

    if (!sport || sport.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Sport is required in URL parameters.",
      });
    }

    const images = await Image.find({
      sport: { $regex: `^${sport}$`, $options: "i" } // exact match, case-insensitive
    });

    // if (!images.length) {
    //   return res.status(400).json({
    //     success: false,
    //     message: `No images found for sport: ${sport}`,
    //   });
    // }

    res.status(200).json({
      success: true,
      message: `Images found for sport: ${sport}`,
      images,
    });

  } catch (error) {
    console.error("Error in getImagesBySport:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching images.",
    });
  }
};


export const deleteImage =async (req, res) => {
  try {
    const imageDoc = await Image.findById(req.params.id);
    if (!imageDoc) return res.status(404).json({ success: false, message: "Image not found" });

    const publicId = imageDoc.image.split("/").pop().split(".")[0]; // basic way to extract Cloudinary public ID
    await cloudinary.uploader.destroy(publicId);
    await Image.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Image deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
}

