/**
 * TypeScript Type Definitions
 * Defines the core interfaces for data models used across the TodayFix.in frontend.
 */

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "USER" | "ADMIN";
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  businesses?: Business[];
  photoUrl?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;
  bio?: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  _count?: {
    businesses: number;
  };
}

export interface City {
  id: number;
  name: string;
  slug: string;
  areas?: Area[];
  _count?: {
    businesses: number;
  };
}

export interface Area {
  id: number;
  name: string;
  slug: string;
  cityId: number;
  city?: City;
}

export interface Business {
  id: number;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  description: string;
  address: string;
  logoUrl?: string | null;
  gallery?: string | null; // Comma-separated or JSON string of image URLs
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  userId: number;
  categoryId: number;
  cityId: number;
  areaId: number;
  category?: {
    name: string;
    icon: string;
  };
  city?: {
    name: string;
  };
  area?: {
    name: string;
  };
  reviews?: Review[];
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  businessId: number;
  userId: number;
  createdAt: string;
  user?: {
    id: number;
    name: string;
  };
  business?: {
    id: number;
    name: string;
  };
}

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  businessId: number;
  userId?: number | null;
  createdAt: string;
  business?: {
    id: number;
    name: string;
    ownerName?: string;
  };
}

export interface ContactLead {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  message: string;
  status: "New" | "In Progress" | "Resolved";
  createdAt: string;
  updatedAt: string;
}
