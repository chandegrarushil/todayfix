/**
 * City Controller
 * Handles cities listing and Admin CRUD management.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";

// Helper to create a URL slug from name
const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
};

/**
 * Get all cities
 * GET /api/cities
 */
export const getCities = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const cities = await prisma.city.findMany({
      include: {
        areas: true,
        _count: {
          select: { businesses: { where: { status: "APPROVED" } } },
        },
      },
      orderBy: { name: "asc" },
    });
    res.status(200).json({ success: true, data: cities });
  } catch (error) {
    console.error("Get Cities Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch cities." });
  }
};

/**
 * Create a new city (ADMIN ONLY)
 * POST /api/cities
 */
export const createCity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name } = req.body;

    if (!name) {
      res.status(400).json({ success: false, message: "City name is required." });
      return;
    }

    const slug = slugify(name);

    // Check unique constraint
    const existing = await prisma.city.findUnique({ where: { slug } });
    if (existing) {
      res.status(400).json({ success: false, message: "City already exists." });
      return;
    }

    const city = await prisma.city.create({
      data: { name, slug },
    });

    res.status(201).json({
      success: true,
      message: "City created successfully.",
      data: city,
    });
  } catch (error) {
    console.error("Create City Error:", error);
    res.status(500).json({ success: false, message: "Failed to create city." });
  }
};

/**
 * Update a city (ADMIN ONLY)
 * PUT /api/cities/:id
 */
export const updateCity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const current = await prisma.city.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "City not found." });
      return;
    }

    const slug = name ? slugify(name) : current.slug;

    // Check duplication
    if (name && slug !== current.slug) {
      const existing = await prisma.city.findUnique({ where: { slug } });
      if (existing) {
        res.status(400).json({ success: false, message: "City with this name already exists." });
        return;
      }
    }

    const updated = await prisma.city.update({
      where: { id: Number(id) },
      data: {
        name: name || current.name,
        slug,
      },
    });

    res.status(200).json({
      success: true,
      message: "City updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update City Error:", error);
    res.status(500).json({ success: false, message: "Failed to update city." });
  }
};

/**
 * Delete a city (ADMIN ONLY)
 * DELETE /api/cities/:id
 */
export const deleteCity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const current = await prisma.city.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "City not found." });
      return;
    }

    await prisma.city.delete({ where: { id: Number(id) } });

    res.status(200).json({ success: true, message: "City deleted successfully." });
  } catch (error) {
    console.error("Delete City Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete city." });
  }
};
