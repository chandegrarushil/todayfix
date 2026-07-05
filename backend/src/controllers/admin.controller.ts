/**
 * Admin Controller
 * Gathers dashboard analytics and coordinates administrator user moderation.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";

/**
 * Fetch total counts and recent records for the dashboard
 * GET /api/admin/dashboard-stats
 */
export const getDashboardStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // Gather all counts in parallel for maximum performance
    const [
      totalBusinesses,
      pendingBusinesses,
      approvedBusinesses,
      rejectedBusinesses,
      totalCategories,
      totalCities,
      totalUsers,
      totalEnquiries,
      totalLeads,
      newLeads,
      recentBusinesses,
      recentEnquiries,
    ] = await Promise.all([
      prisma.business.count(),
      prisma.business.count({ where: { status: "PENDING" } }),
      prisma.business.count({ where: { status: "APPROVED" } }),
      prisma.business.count({ where: { status: "REJECTED" } }),
      prisma.category.count(),
      prisma.city.count(),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.enquiry.count(),
      prisma.contactLead.count(),
      prisma.contactLead.count({ where: { status: "New" } }),
      prisma.business.findMany({
        take: 50,
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true } },
          city: { select: { name: true } },
          area: { select: { name: true } },
        },
      }),
      prisma.enquiry.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          business: { select: { name: true } },
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalBusinesses,
        pendingBusinesses,
        approvedBusinesses,
        rejectedBusinesses,
        totalCategories,
        totalCities,
        totalUsers,
        totalEnquiries,
        totalLeads,
        newLeads,
      },
      recentBusinesses,
      recentEnquiries,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ success: false, message: "Failed to load dashboard metrics." });
  }
};


/**
 * View list of registered users
 * GET /api/admin/users
 */
export const getUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        _count: {
          select: { businesses: true, reviews: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    console.error("Admin Get Users Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch user accounts." });
  }
};

/**
 * Toggle User status ACTIVE/INACTIVE
 * PUT /api/admin/users/:id/status
 */
export const changeUserStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Expect "ACTIVE" or "INACTIVE"

    if (!status || !["ACTIVE", "INACTIVE"].includes(status)) {
      res.status(400).json({ success: false, message: "Invalid status value." });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) {
      res.status(404).json({ success: false, message: "User account not found." });
      return;
    }

    // Prevent admin from disabling their own account
    if (user.id === req.user?.id) {
      res.status(400).json({ success: false, message: "You cannot disable your own admin account!" });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: Number(id) },
      data: { status },
      select: { id: true, name: true, email: true, status: true },
    });

    res.status(200).json({
      success: true,
      message: `User status changed to ${status}.`,
      data: updated,
    });
  } catch (error) {
    console.error("Admin Change Status Error:", error);
    res.status(500).json({ success: false, message: "Failed to update user status." });
  }
};

/**
 * Delete a user account
 * DELETE /api/admin/users/:id
 */
export const deleteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) {
      res.status(404).json({ success: false, message: "User account not found." });
      return;
    }

    if (user.id === req.user?.id) {
      res.status(400).json({ success: false, message: "You cannot delete your own admin account!" });
      return;
    }

    await prisma.user.delete({ where: { id: Number(id) } });

    res.status(200).json({ success: true, message: "User account deleted successfully." });
  } catch (error) {
    console.error("Admin Delete User Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete user." });
  }
};
