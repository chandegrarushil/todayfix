/**
 * Master Routes Index
 * Combines all modular route controllers under an Express Router.
 */

import { Router } from "express";
import authRoutes from "./auth.routes";
import businessRoutes from "./business.routes";
import categoryRoutes from "./category.routes";
import cityRoutes from "./city.routes";
import areaRoutes from "./area.routes";
import enquiryRoutes from "./enquiry.routes";
import reviewRoutes from "./review.routes";
import adminRoutes from "./admin.routes";
import contactRoutes from "./contact.routes";

const router = Router();

// Register sub-routers
router.use("/auth", authRoutes);
router.use("/businesses", businessRoutes);
router.use("/categories", categoryRoutes);
router.use("/cities", cityRoutes);
router.use("/areas", areaRoutes);
router.use("/enquiries", enquiryRoutes);
router.use("/reviews", reviewRoutes);
router.use("/admin", adminRoutes);
router.use("/contact", contactRoutes);

export default router;
