/**
 * Category Controller
 * Handles categories public viewing and Admin CRUD management.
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
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-"); // Replace multiple - with single -
};

/**
 * Get all categories
 * GET /api/categories
 */
export const getCategories = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { businesses: { where: { status: "APPROVED" } } },
        },
      },
      orderBy: { name: "asc" },
    });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error("Get Categories Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch categories." });
  }
};

/**
 * Create a new category (ADMIN ONLY)
 * POST /api/categories
 */
export const createCategory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, icon } = req.body;

    if (!name || !icon) {
      res.status(400).json({ success: false, message: "Name and icon are required." });
      return;
    }

    const slug = slugify(name);

    // Check unique constraint
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      res.status(400).json({ success: false, message: "Category already exists." });
      return;
    }

    const category = await prisma.category.create({
      data: { name, slug, icon },
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    res.status(500).json({ success: false, message: "Failed to create category." });
  }
};

/**
 * Update a category (ADMIN ONLY)
 * PUT /api/categories/:id
 */
export const updateCategory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, icon } = req.body;

    const current = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "Category not found." });
      return;
    }

    const slug = name ? slugify(name) : current.slug;

    // Check slug duplication
    if (name && slug !== current.slug) {
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (existing) {
        res.status(400).json({ success: false, message: "Category with this name already exists." });
        return;
      }
    }

    const updated = await prisma.category.update({
      where: { id: Number(id) },
      data: {
        name: name || current.name,
        slug,
        icon: icon || current.icon,
      },
    });

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    res.status(500).json({ success: false, message: "Failed to update category." });
  }
};

/**
 * Delete a category (ADMIN ONLY)
 * DELETE /api/categories/:id
 */
export const deleteCategory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const current = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!current) {
      res.status(404).json({ success: false, message: "Category not found." });
      return;
    }

    await prisma.category.delete({ where: { id: Number(id) } });

    res.status(200).json({ success: true, message: "Category deleted successfully." });
  } catch (error) {
    console.error("Delete Category Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete category." });
  }
};
