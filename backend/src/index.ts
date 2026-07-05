/**
 * TodayFix Backend Server Entry Point
 * Initializes Express middlewares, routing configurations, static directories,
 * and starts listening for HTTP client connections.
 */

import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import apiRoutes from "./routes";
import { errorHandler } from "./middlewares/error.middleware";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing (CORS) so the Next.js client can connect
app.use(cors());

// Parse incoming request payloads
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local upload folders statically
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));

// Hook up modular API endpoints under the /api namespace
app.use("/api", apiRoutes);

// Health-check endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to TodayFix.in REST API. Server is active and operational.",
  });
});

// Register centralized global error handler middleware (must be at the end)
app.use(errorHandler as any);

// Start listening for traffic
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  TodayFix.in Server running on http://localhost:${PORT}`);
  console.log(`  Local uploads accessible at: http://localhost:${PORT}/uploads`);
  console.log(`==================================================`);
});
