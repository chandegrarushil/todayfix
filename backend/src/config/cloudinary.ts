/**
 * Cloudinary Storage Configuration
 * Configures Cloudinary for cloud image uploads, with a fallback helper
 * to save files locally on disk if Cloudinary credentials are not set.
 */

import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

// Flag to check if Cloudinary is fully configured
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== "dummy_cloud_name" &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== "dummy_api_key" &&
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_API_SECRET !== "dummy_api_secret";

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
} else {
  console.log("Cloudinary not configured. Falling back to local filesystem storage.");
}

/**
 * Uploads a file either to Cloudinary or to the local filesystem (fallback).
 * @param file The Multer File object containing path and original name
 * @param folder The folder name inside Cloudinary or local directory
 * @returns The public URL of the uploaded image
 */
export const uploadImage = async (file: Express.Multer.File, folder: string): Promise<string> => {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `todayfix/${folder}`,
      });
      // Delete temporary local file created by Multer diskStorage
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (error) {
      console.error("Cloudinary upload failed, falling back to local:", error);
      // Fall through to local upload on error
    }
  }

  // Fallback: Local upload
  const uploadsDir = path.join(__dirname, "../../public/uploads", folder);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const fileName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
  const targetPath = path.join(uploadsDir, fileName);

  // Move the temporary file to the final local upload path
  fs.renameSync(file.path, targetPath);

  // Return the server URL path
  return `/uploads/${folder}/${fileName}`;
};
