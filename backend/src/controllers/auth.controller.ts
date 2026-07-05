/**
 * Authentication Controller
 * Handles user registration, login, logout, and profile operations.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";
import { hashPassword, comparePassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone } = req.body;

    // Basic Input Validation
    if (!name || !email || !password || !phone) {
      res.status(400).json({ success: false, message: "All fields are required." });
      return;
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ success: false, message: "Email is already registered." });
      return;
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // If first user, make them ADMIN for testing/evaluation purposes
    const count = await prisma.user.count();
    const role = count === 0 ? "ADMIN" : "USER";

    // Create user in database
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role,
        status: "ACTIVE",
      },
    });

    // Generate JWT token
    const token = generateToken({ userId: user.id, role: user.role });

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ success: false, message: "Failed to register user." });
  }
};

/**
 * Log in an existing user
 * POST /api/auth/login
 */
export const login = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      res.status(400).json({ success: false, message: "Email and password are required." });
      return;
    }

    // Find user in database
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ success: false, message: "Invalid email or password." });
      return;
    }

    // Check if user is active
    if (user.status !== "ACTIVE") {
      res.status(403).json({ success: false, message: "Your account is inactive/suspended." });
      return;
    }

    // Compare passwords
    const isPasswordMatch = await comparePassword(password, user.password);
    if (!isPasswordMatch) {
      res.status(401).json({ success: false, message: "Invalid email or password." });
      return;
    }

    // Generate JWT token
    const token = generateToken({ userId: user.id, role: user.role });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Failed to log in." });
  }
};

/**
 * Logout placeholder (Frontend clears token from localStorage)
 * POST /api/auth/logout
 */
export const logout = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

/**
 * Retrieve current user profile
 * GET /api/auth/profile
 */
export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    // Get fresh profile details and user's businesses
    const profile = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        businesses: {
          include: {
            category: { select: { name: true } },
            city: { select: { name: true } },
            area: { select: { name: true } },
          },
        },
      },
    });

    if (!profile) {
      res.status(404).json({ success: false, message: "Profile not found." });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        role: profile.role,
        status: profile.status,
        photoUrl: profile.photoUrl,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        pincode: profile.pincode,
        bio: profile.bio,
        createdAt: profile.createdAt,
        businesses: profile.businesses,
      },
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: "Failed to load profile details." });
  }
};

/**
 * Update current user profile
 * PUT /api/auth/profile
 */
export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { name, email, phone, password, city, state, country, pincode, bio, removePhoto } = req.body;
    const userId = req.user.id;

    // Check if new email is taken
    if (email && email !== req.user.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        res.status(400).json({ success: false, message: "Email is already taken." });
        return;
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (password) {
      updateData.password = await hashPassword(password);
    }

    // Additional Profile fields
    if (city !== undefined) updateData.city = city === "" ? null : city;
    if (state !== undefined) updateData.state = state === "" ? null : state;
    if (country !== undefined) updateData.country = country === "" ? null : country;
    if (pincode !== undefined) updateData.pincode = pincode === "" ? null : pincode;
    if (bio !== undefined) updateData.bio = bio === "" ? null : bio;

    // Handle profile photo upload or removal
    if (req.file) {
      const { uploadImage } = require("../config/cloudinary");
      const photoUrl = await uploadImage(req.file, "profiles");
      updateData.photoUrl = photoUrl;
    } else if (removePhoto === "true" || removePhoto === true) {
      updateData.photoUrl = null;
    }

    // Perform database update
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        photoUrl: updatedUser.photoUrl,
        city: updatedUser.city,
        state: updatedUser.state,
        country: updatedUser.country,
        pincode: updatedUser.pincode,
        bio: updatedUser.bio,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ success: false, message: "Failed to update profile." });
  }
};
