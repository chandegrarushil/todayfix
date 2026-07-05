/**
 * Global Error Handler Middleware
 * Catches all runtime exceptions thrown by routes or controllers,
 * logs the issue, and sends a clean JSON error response back.
 */

import { Request, Response, NextFunction } from "express";

export interface CustomError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  console.error(`[Error Handler] [${req.method}] ${req.path} -> Status ${statusCode}:`, err);

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};
