/**
 * Area Controller
 * Handles area listings and Admin CRUD management.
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
 * Get areas
 * GET /api/areas
 */
export const getAreas = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { cityId } = req.query;

    const where: any = {};
    if (cityId) {
      where.cityId = Number(cityId);
    }

    const areas = await prisma.area.findMany({
      where,
      include: {
        city: { select: { name: true } },
      },
      orderBy: { name: "asc" },
    });

    res.status(200).json({ success: true, count: areas.length, data: areas });
  } catch (error) {
    console.error("Get Areas Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch areas." });
  }
};

/**
 * Create a new area (ADMIN ONLY)
 * POST /api/areas
 */
export const createArea = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, cityId } = req.body;

    if (!name || !cityId) {
      res.status(400).json({ success: false, message: "Area name and City ID are required." });
      return;
    }

    // Verify City exists
    const city = await prisma.city.findUnique({ where: { id: Number(cityId) } });
    if (!city) {
      res.status(404).json({ success: false, message: "City not found." });
      return;
    }

    const slug = slugify(name);

    // Check unique area slug in the same city
    const existing = await prisma.area.findUnique({
      where: {
        cityId_slug: {
          cityId: Number(cityId),
          slug,
        },
      },
    });

    if (existing) {
      res.status(400).json({ success: false, message: "Area already exists in this city." });
      return;
    }

    const area = await prisma.area.create({
      data: {
        name,
        slug,
        cityId: Number(cityId),
      },
    });

    res.status(201).json({
      success: true,
      message: "Area created successfully.",
      data: area,
    });
  } catch (error) {
    console.error("Create Area Error:", error);
    res.status(500).json({ success: false, message: "Failed to create area." });
  }
};

/**
 * Update an area (ADMIN ONLY)
 * PUT /api/areas/:id
 */
export const updateArea = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, cityId } = req.body;

    const current = await prisma.area.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "Area not found." });
      return;
    }

    const targetCityId = cityId ? Number(cityId) : current.cityId;
    const slug = name ? slugify(name) : current.slug;

    // Verify City exists if updating
    if (cityId) {
      const city = await prisma.city.findUnique({ where: { id: targetCityId } });
      if (!city) {
        res.status(404).json({ success: false, message: "City not found." });
        return;
      }
    }

    // Check unique constraint if city or name changed
    if (name || cityId) {
      const existing = await prisma.area.findUnique({
        where: {
          cityId_slug: {
            cityId: targetCityId,
            slug,
          },
        },
      });

      if (existing && existing.id !== Number(id)) {
        res.status(400).json({ success: false, message: "Area already exists in target city." });
        return;
      }
    }

    const updated = await prisma.area.update({
      where: { id: Number(id) },
      data: {
        name: name || current.name,
        slug,
        cityId: targetCityId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Area updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update Area Error:", error);
    res.status(500).json({ success: false, message: "Failed to update area." });
  }
};

/**
 * Delete an area (ADMIN ONLY)
 * DELETE /api/areas/:id
 */
export const deleteArea = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const current = await prisma.area.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "Area not found." });
      return;
    }

    await prisma.area.delete({ where: { id: Number(id) } });

    res.status(200).json({ success: true, message: "Area deleted successfully." });
  } catch (error) {
    console.error("Delete Area Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete area." });
  }
};
