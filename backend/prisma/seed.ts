/**
 * Database Seed Script
 * Pre-populates the database with initial cities, areas, categories,
 * users (admin and listings owners), businesses, reviews, and enquiries.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // 1. Clear existing database records
  await prisma.enquiry.deleteMany();
  await prisma.review.deleteMany();
  await prisma.business.deleteMany();
  await prisma.area.deleteMany();
  await prisma.city.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("Cleared existing data.");

  // 2. Hash default passwords
  const hashedPassword = await bcrypt.hash("Password123", 10);

  // 3. Create Users
  const admin = await prisma.user.create({
    data: {
      name: "TodayFix Admin",
      email: "admin@todayfix.in",
      password: hashedPassword,
      phone: "9876543210",
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      name: "Ramesh Kumar",
      email: "ramesh@todayfix.in",
      password: hashedPassword,
      phone: "9811122233",
      role: "USER",
      status: "ACTIVE",
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: "Suresh Sharma",
      email: "suresh@todayfix.in",
      password: hashedPassword,
      phone: "9822233344",
      role: "USER",
      status: "ACTIVE",
    },
  });

  const normalUser = await prisma.user.create({
    data: {
      name: "Amit Patel",
      email: "amit@gmail.com",
      password: hashedPassword,
      phone: "9833344455",
      role: "USER",
      status: "ACTIVE",
    },
  });

  console.log("Users created.");

  // 4. Create Categories
  const catPlumbing = await prisma.category.create({
    data: { name: "Plumbing Services", slug: "plumbing", icon: "Wrench" },
  });
  const catElectrician = await prisma.category.create({
    data: { name: "Electrical Works", slug: "electrical", icon: "Lightbulb" },
  });
  const catCleaning = await prisma.category.create({
    data: { name: "Home Cleaning", slug: "cleaning", icon: "Sparkles" },
  });
  const catAppliance = await prisma.category.create({
    data: { name: "Appliance Repair", slug: "appliances", icon: "Tv" },
  });
  const catCarpentry = await prisma.category.create({
    data: { name: "Carpentry Works", slug: "carpentry", icon: "Hammer" },
  });
  const catPainting = await prisma.category.create({
    data: { name: "Home Painting", slug: "painting", icon: "Paintbrush" },
  });

  console.log("Categories created.");

  // 5. Create Cities
  const cityMumbai = await prisma.city.create({
    data: { name: "Mumbai", slug: "mumbai" },
  });
  const cityDelhi = await prisma.city.create({
    data: { name: "Delhi", slug: "delhi" },
  });
  const cityBangalore = await prisma.city.create({
    data: { name: "Bangalore", slug: "bangalore" },
  });

  console.log("Cities created.");

  // 6. Create Areas
  const areaBandra = await prisma.area.create({
    data: { name: "Bandra West", slug: "bandra-west", cityId: cityMumbai.id },
  });
  const areaAndheri = await prisma.area.create({
    data: { name: "Andheri East", slug: "andheri-east", cityId: cityMumbai.id },
  });

  const areaCP = await prisma.area.create({
    data: { name: "Connaught Place", slug: "connaught-place", cityId: cityDelhi.id },
  });
  const areaSaket = await prisma.area.create({
    data: { name: "Saket", slug: "saket", cityId: cityDelhi.id },
  });

  const areaKoramangala = await prisma.area.create({
    data: { name: "Koramangala", slug: "koramangala", cityId: cityBangalore.id },
  });
  const areaWhitefield = await prisma.area.create({
    data: { name: "Whitefield", slug: "whitefield", cityId: cityBangalore.id },
  });

  console.log("Areas created.");

  // 7. Create Businesses
  const biz1 = await prisma.business.create({
    data: {
      name: "Ramesh Plumbing & Leakage Fixers",
      ownerName: "Ramesh Kumar",
      email: "contact@rameshplumbing.com",
      phone: "9811122233",
      description: "We provide high-quality plumbing services including leakage repairs, pipe installations, tap replacements, and water tank cleaning. Open 24/7 for emergency fixes.",
      address: "Shop No. 12, Link Road, Bandra West",
      logoUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=200&auto=format&fit=crop",
      gallery: JSON.stringify([
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=600&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600&auto=format&fit=crop"
      ]),
      status: "APPROVED",
      userId: owner1.id,
      categoryId: catPlumbing.id,
      cityId: cityMumbai.id,
      areaId: areaBandra.id,
    },
  });

  const biz2 = await prisma.business.create({
    data: {
      name: "SuperClean Home Services",
      ownerName: "Suresh Sharma",
      email: "info@superclean.co.in",
      phone: "9822233344",
      description: "Professional deep cleaning services for apartments, villas, and commercial offices. We use eco-friendly chemicals and mechanized cleaning equipment.",
      address: "Block C, Saket District Centre",
      logoUrl: "https://images.unsplash.com/photo-1563453392212-326f5e854473?q=80&w=200&auto=format&fit=crop",
      gallery: JSON.stringify([
        "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?q=80&w=600&auto=format&fit=crop"
      ]),
      status: "APPROVED",
      userId: owner2.id,
      categoryId: catCleaning.id,
      cityId: cityDelhi.id,
      areaId: areaSaket.id,
    },
  });

  const biz3 = await prisma.business.create({
    data: {
      name: "Bangalore PowerGrid Electricians",
      ownerName: "Suresh Sharma",
      email: "support@powergridbiz.in",
      phone: "9822233344",
      description: "Residential electrical wiring, short circuit fixes, fan and geyser installations. Licensed electricians available at short notice.",
      address: "14th Main Road, Koramangala 4th Block",
      logoUrl: "https://images.unsplash.com/photo-1621905252507-b354bc25edac?q=80&w=200&auto=format&fit=crop",
      gallery: JSON.stringify([]),
      status: "APPROVED",
      userId: owner2.id,
      categoryId: catElectrician.id,
      cityId: cityBangalore.id,
      areaId: areaKoramangala.id,
    },
  });

  // Pending business listing for Admin review
  const bizPending = await prisma.business.create({
    data: {
      name: "Deluxe Paints and Decors",
      ownerName: "Ramesh Kumar",
      email: "deluxepaints@outlook.com",
      phone: "9811122233",
      description: "Expert interior and exterior painting services. Wall texturing, waterproof coatings, and color consultations. Request a quotation today.",
      address: "105, Connaught Circus, Connaught Place",
      logoUrl: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=200&auto=format&fit=crop",
      gallery: JSON.stringify([]),
      status: "PENDING",
      userId: owner1.id,
      categoryId: catPainting.id,
      cityId: cityDelhi.id,
      areaId: areaCP.id,
    },
  });

  console.log("Businesses created.");

  // 8. Create Reviews
  await prisma.review.create({
    data: {
      rating: 5,
      comment: "Ramesh arrived on time and fixed my kitchen sink leakage in 15 minutes! Very professional and reasonable charges.",
      businessId: biz1.id,
      userId: normalUser.id,
    },
  });

  await prisma.review.create({
    data: {
      rating: 4,
      comment: "Good deep cleaning service. The team was thorough, though they took a bit longer than estimated.",
      businessId: biz2.id,
      userId: normalUser.id,
    },
  });

  console.log("Reviews created.");

  // 9. Create Enquiries
  await prisma.enquiry.create({
    data: {
      name: "Alok Gupta",
      email: "alok@yahoo.com",
      phone: "9988776655",
      message: "Hello, I want to get my water tank cleaned. What are your charges for a 1000-liter tank?",
      businessId: biz1.id,
      userId: null, // Guest enquiry
    },
  });

  await prisma.enquiry.create({
    data: {
      name: "Amit Patel",
      email: "amit@gmail.com",
      phone: "9833344455",
      message: "Hi, do you provide corporate office deep cleaning on weekends? Please send a price list.",
      businessId: biz2.id,
      userId: normalUser.id, // Registered user enquiry
    },
  });

  console.log("Enquiries created.");
  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding process:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
