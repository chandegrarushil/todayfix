/**
 * Business Controller
 * Handles CRUD operations, listing with advanced filters, approvals, and file uploads.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";
import { uploadImage } from "../config/cloudinary";

/**
 * Get all business listings with search filters
 * GET /api/businesses
 */
export const getBusinesses = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { categoryId, cityId, areaId, keyword, status } = req.query;

    const where: any = {};

    // Apply filters if provided
    if (categoryId) {
      where.categoryId = Number(categoryId);
    }
    if (cityId) {
      where.cityId = Number(cityId);
    }
    if (areaId) {
      where.areaId = Number(areaId);
    }

    // Keyword search on name, description, address
    if (keyword) {
      where.OR = [
        { name: { contains: String(keyword) } },
        { description: { contains: String(keyword) } },
        { address: { contains: String(keyword) } },
        { ownerName: { contains: String(keyword) } },
      ];
    }

    // Default status filtering:
    // If Admin requests a specific status, use it. Otherwise, default to APPROVED for public view.
    if (status) {
      where.status = String(status);
    } else {
      where.status = "APPROVED";
    }

    const businesses = await prisma.business.findMany({
      where,
      include: {
        category: { select: { name: true, icon: true } },
        city: { select: { name: true } },
        area: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, count: businesses.length, data: businesses });
  } catch (error) {
    console.error("Get Businesses Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch businesses." });
  }
};

/**
 * Get a single business listing by ID
 * GET /api/businesses/:id
 */
export const getBusinessById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const business = await prisma.business.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        city: true,
        area: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
        reviews: {
          include: {
            user: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!business) {
      res.status(404).json({ success: false, message: "Business not found." });
      return;
    }

    res.status(200).json({ success: true, data: business });
  } catch (error) {
    console.error("Get Business By ID Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch business details." });
  }
};

/**
 * Create a new business listing
 * POST /api/businesses
 */
export const createBusiness = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { name, ownerName, email, phone, description, address, categoryId, cityId, areaId } = req.body;

    // Validate parameters
    if (!name || !ownerName || !email || !phone || !description || !address || !categoryId || !cityId || !areaId) {
      res.status(400).json({ success: false, message: "All listing details are required." });
      return;
    }

    // Handle File Uploads (Logo & Gallery images) via Multer
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    
    let logoUrl = null;
    let galleryUrls: string[] = [];

    // 1. Upload Logo if present
    if (files && files["logo"] && files["logo"].length > 0) {
      logoUrl = await uploadImage(files["logo"][0], "logos");
    }

    // 2. Upload Gallery images if present
    if (files && files["gallery"] && files["gallery"].length > 0) {
      const uploadPromises = files["gallery"].map((file) => uploadImage(file, "gallery"));
      galleryUrls = await Promise.all(uploadPromises);
    }

    // Default status: Admins listings are auto-approved. User listings are pending.
    const initialStatus = req.user.role === "ADMIN" ? "APPROVED" : "PENDING";

    // Insert into database
    const business = await prisma.business.create({
      data: {
        name,
        ownerName,
        email,
        phone,
        description,
        address,
        logoUrl,
        gallery: JSON.stringify(galleryUrls),
        status: initialStatus,
        userId: req.user.id,
        categoryId: Number(categoryId),
        cityId: Number(cityId),
        areaId: Number(areaId),
      },
    });

    res.status(201).json({
      success: true,
      message: "Business listing registered successfully.",
      data: business,
    });
  } catch (error) {
    console.error("Create Business Error:", error);
    res.status(500).json({ success: false, message: "Failed to register business listing." });
  }
};

/**
 * Update an existing business listing
 * PUT /api/businesses/:id
 */
export const updateBusiness = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { id } = req.params;
    const { name, ownerName, email, phone, description, address, categoryId, cityId, areaId } = req.body;

    // Find the business first to verify ownership or admin role
    const business = await prisma.business.findUnique({
      where: { id: Number(id) },
    });

    if (!business) {
      res.status(404).json({ success: false, message: "Business not found." });
      return;
    }

    // Allow edit only by the owner or an administrator
    if (business.userId !== req.user.id && req.user.role !== "ADMIN") {
      res.status(403).json({ success: false, message: "Access denied. You do not own this listing." });
      return;
    }

    // Process new file uploads if sent
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    
    let logoUrl = business.logoUrl;
    let galleryUrls = business.gallery ? JSON.parse(business.gallery) : [];

    if (files && files["logo"] && files["logo"].length > 0) {
      logoUrl = await uploadImage(files["logo"][0], "logos");
    }

    if (files && files["gallery"] && files["gallery"].length > 0) {
      const uploadPromises = files["gallery"].map((file) => uploadImage(file, "gallery"));
      const newUrls = await Promise.all(uploadPromises);
      galleryUrls = [...galleryUrls, ...newUrls]; // append new images
    }

    // Update database record
    const updatedBusiness = await prisma.business.update({
      where: { id: Number(id) },
      data: {
        name: name || business.name,
        ownerName: ownerName || business.ownerName,
        email: email || business.email,
        phone: phone || business.phone,
        description: description || business.description,
        address: address || business.address,
        logoUrl,
        gallery: JSON.stringify(galleryUrls),
        categoryId: categoryId ? Number(categoryId) : business.categoryId,
        cityId: cityId ? Number(cityId) : business.cityId,
        areaId: areaId ? Number(areaId) : business.areaId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Business listing updated successfully.",
      data: updatedBusiness,
    });
  } catch (error) {
    console.error("Update Business Error:", error);
    res.status(500).json({ success: false, message: "Failed to update business." });
  }
};

/**
 * Delete a business listing
 * DELETE /api/businesses/:id
 */
export const deleteBusiness = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { id } = req.params;

    // Verify business exists and user owns it or is admin
    const business = await prisma.business.findUnique({
      where: { id: Number(id) },
    });

    if (!business) {
      res.status(404).json({ success: false, message: "Business not found." });
      return;
    }

    if (business.userId !== req.user.id && req.user.role !== "ADMIN") {
      res.status(403).json({ success: false, message: "Access denied. You do not own this listing." });
      return;
    }

    // Delete business listing (Cascade relations defined in prisma schema)
    await prisma.business.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ success: true, message: "Business listing deleted successfully." });
  } catch (error) {
    console.error("Delete Business Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete listing." });
  }
};

/**
 * Approve or reject a business listing (ADMIN ONLY)
 * PUT /api/businesses/:id/approve
 */
export const approveBusiness = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Expect "APPROVED" or "REJECTED" or "PENDING"

    if (!status || !["APPROVED", "REJECTED", "PENDING"].includes(status)) {
      res.status(400).json({ success: false, message: "Invalid status value." });
      return;
    }

    const business = await prisma.business.findUnique({ where: { id: Number(id) } });
    if (!business) {
      res.status(404).json({ success: false, message: "Business listing not found." });
      return;
    }

    const updatedBusiness = await prisma.business.update({
      where: { id: Number(id) },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: `Business listing status updated to ${status}.`,
      data: updatedBusiness,
    });
  } catch (error) {
    console.error("Approve Business Error:", error);
    res.status(500).json({ success: false, message: "Failed to approve listing." });
  }
};
