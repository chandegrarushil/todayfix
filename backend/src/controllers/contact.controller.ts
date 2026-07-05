/**
 * Contact Lead Controller
 * Manages customer support tickets (ContactLeads) submitted via the Contact Us form.
 */

import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import prisma from "../config/db";

/**
 * Submit a new contact lead
 * POST /api/contact
 */
export const createContactLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { fullName, email, phoneNumber, subject, message } = req.body;

    if (!fullName || !email || !phoneNumber || !subject || !message) {
      res.status(400).json({ success: false, message: "All fields (fullName, email, phoneNumber, subject, message) are required." });
      return;
    }

    const lead = await prisma.contactLead.create({
      data: {
        fullName,
        email,
        phoneNumber,
        subject,
        message,
        status: "New", // Default status
      },
    });

    res.status(201).json({
      success: true,
      message: "Your support request has been submitted successfully.",
      data: lead,
    });
  } catch (error) {
    console.error("Create Contact Lead Error:", error);
    res.status(500).json({ success: false, message: "Internal server error. Failed to save contact lead." });
  }
};

/**
 * View contact leads (ADMIN only)
 * GET /api/contact
 */
export const getContactLeads = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { status, search } = req.query;

    const where: any = {};

    if (status && status !== "All") {
      where.status = String(status);
    }

    if (search) {
      const queryStr = String(search);
      where.OR = [
        { fullName: { contains: queryStr } },
        { email: { contains: queryStr } },
        { subject: { contains: queryStr } },
      ];
    }

    const leads = await prisma.contactLead.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    console.error("Get Contact Leads Error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve contact leads." });
  }
};

/**
 * Update contact lead status (ADMIN only)
 * PUT /api/contact/:id/status
 */
export const updateLeadStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Expect "New", "In Progress", or "Resolved"

    if (!status || !["New", "In Progress", "Resolved"].includes(status)) {
      res.status(400).json({ success: false, message: "Invalid status value. Must be 'New', 'In Progress', or 'Resolved'." });
      return;
    }

    const lead = await prisma.contactLead.findUnique({
      where: { id: Number(id) },
    });

    if (!lead) {
      res.status(404).json({ success: false, message: "Contact lead not found." });
      return;
    }

    const updatedLead = await prisma.contactLead.update({
      where: { id: Number(id) },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: `Lead status updated to ${status}.`,
      data: updatedLead,
    });
  } catch (error) {
    console.error("Update Lead Status Error:", error);
    res.status(500).json({ success: false, message: "Failed to update lead status." });
  }
};

/**
 * Delete a contact lead (ADMIN only)
 * DELETE /api/contact/:id
 */
export const deleteLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const lead = await prisma.contactLead.findUnique({
      where: { id: Number(id) },
    });

    if (!lead) {
      res.status(404).json({ success: false, message: "Contact lead not found." });
      return;
    }

    await prisma.contactLead.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ success: true, message: "Lead deleted successfully." });
  } catch (error) {
    console.error("Delete Contact Lead Error:", error);
    res.status(500).json({ success: false, message: "Failed to delete contact lead." });
  }
};
