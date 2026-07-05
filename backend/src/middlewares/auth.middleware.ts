/**
 * Authentication & Authorization Middleware
 * Verifies requests using JWT and checks if the authenticated user has Admin rights.
 */

import { Response, NextFunction, Request } from "express";
import { verifyToken } from "../utils/jwt";
import prisma from "../config/db";

// Extend Request type to hold authenticated user details
export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
    name: string;
  };
}

/**
 * Protects routes by verifying the JWT sent in the Authorization header.
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ success: false, message: "Access denied. No token provided." });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    // Verify user exists and is ACTIVE in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, name: true, status: true },
    });

    if (!user) {
      res.status(401).json({ success: false, message: "User no longer exists." });
      return;
    }

    if (user.status !== "ACTIVE") {
      res.status(403).json({ success: false, message: "User account is suspended." });
      return;
    }

    // Attach user to Request
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: "Invalid or expired authentication token." });
  }
};

/**
 * RESTRICTS access to Admin role only. Must be used AFTER the authenticate middleware.
 */
export const isAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== "ADMIN") {
    res.status(403).json({ success: false, message: "Access denied. Administrators only." });
    return;
  }
  next();
};
