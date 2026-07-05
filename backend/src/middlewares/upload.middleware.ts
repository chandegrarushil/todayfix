/**
 * Multer File Upload Middleware
 * Handles incoming multipart/form-data requests (image files), validates
 * file sizes and formats, and stores them temporarily on disk.
 */

import multer from "multer";
import path from "path";
import fs from "fs";

// Create temp upload directory if it does not exist
const tempDir = path.join(__dirname, "../../public/uploads/temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Disk storage settings for temporary placement
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

// Configure Multer limits and format filter
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB maximum size
  fileFilter: (req, file, cb) => {
    const allowedExtensions = /jpeg|jpg|png|webp|gif/;
    const mimetypeMatches = allowedExtensions.test(file.mimetype);
    const extensionMatches = allowedExtensions.test(
      path.extname(file.originalname).toLowerCase()
    );

    if (mimetypeMatches && extensionMatches) {
      return cb(null, true);
    }
    
    cb(new Error("Only images (.jpeg, .jpg, .png, .webp, .gif) are allowed!"));
  },
});
