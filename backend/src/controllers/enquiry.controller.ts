/**
 * Enquiry Controller
 * Handles customer enquiries sent to businesses, and admin/owner retrieval.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";

/**
 * Submit an enquiry for a business
 * POST /api/enquiries
 */
export const createEnquiry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, phone, message, businessId } = req.body;

    if (!name || !email || !phone || !message || !businessId) {
      res.status(400).json({ success: false, message: "All fields are required to submit an enquiry." });
      return;
    }

    // Verify Business exists
    const business = await prisma.business.findUnique({
      where: { id: Number(businessId) },
    });

    if (!business) {
      res.status(404).json({ success: false, message: "Target business listing not found." });
      return;
    }

    // Check if user is logged in
    const userId = req.user ? req.user.id : null;

    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        email,
        phone,
        message,
        businessId: Number(businessId),
        userId,
      },
    });

    res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted. The owner will contact you shortly.",
      data: enquiry,
    });
  } catch (error) {
    console.error("Create Enquiry Error:", error);
    res.status(500).json({ success: false, message: "Failed to submit enquiry." });
  }
};

/**
 * View enquiries (ADMIN gets all, USER gets enquiries submitted to their registered businesses)
 * GET /api/enquiries
 */
export const getEnquiries = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    let enquiries;

    if (req.user.role === "ADMIN") {
      // Admins see all enquiries in the directory
      enquiries = await prisma.enquiry.findMany({
        include: {
          business: { select: { id: true, name: true, ownerName: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // Regular business owners see enquiries for their businesses
      enquiries = await prisma.enquiry.findMany({
        where: {
          business: {
            userId: req.user.id,
          },
        },
        include: {
          business: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    res.status(200).json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    console.error("Get Enquiries Error:", error);
    res.status(500).json({ success: false, message: "Failed to load enquiries." });
  }
};

/**
 * Delete an enquiry
 * DELETE /api/enquiries/:id
 */
export const deleteEnquiry = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: "Unauthorized." });
      return;
    }

    const { id } = req.params;

    const enquiry = await prisma.enquiry.findUnique({
      where: { id: Number(id) },
      include: { business: true },
    });

    if (!enquiry) {
      res.status(404).json({ success: false, message: "Enquiry not found." });
      return;
    }

    // Allow deletion if user is Admin OR owns the business that received the enquiry
    if (req.user.role !== "ADMIN" && enquiry.business.userId !== req.user.id) {
      res.status(403).json({ success: false, message: "Access denied. Action not authorized." });
      return;
    }

    await prisma.enquiry.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ success: true, message: "Enquiry deleted successfully." });
  } catch (error) {
    console.error("Delete Enquiry Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete enquiry." });
  }
};
