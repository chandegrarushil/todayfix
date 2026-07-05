/**
 * Database Configuration
 * Initializes and exports a singleton instance of the Prisma Client.
 */

import { PrismaClient } from "@prisma/client";

// Instantiate the client
const prisma = new PrismaClient();

export default prisma;
