"use client";

/**
 * Business Card Component
 * Displays a summarized view of a business listing with hover micro-animations.
 */

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, MapPin, Phone, ArrowRight, Tag } from "lucide-react";
import { Business } from "../types";
import { FALLBACK_IMAGES } from "../constants";

interface BusinessCardProps {
  business: Business;
}

export default function BusinessCard({ business }: BusinessCardProps) {
  // Parse gallery or logo fallbacks
  const logo = business.logoUrl || FALLBACK_IMAGES.LOGO;
  
  // Calculate average rating
  const reviewCount = business.reviews?.length || 0;
  const averageRating = reviewCount > 0 
    ? (business.reviews!.reduce((acc, rev) => acc + rev.rating, 0) / reviewCount).toFixed(1)
    : "N/A";

  // Build backend static server image address if local upload path is returned
  const getImageUrl = (url: string) => {
    if (!url) return FALLBACK_IMAGES.LOGO;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    return `${backendUrl}${url}`;
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-smooth overflow-hidden flex flex-col h-full"
    >
      {/* Header Banner Block */}
      <div className="relative h-32 bg-gradient-to-r from-blue-500 to-indigo-600 p-4 flex justify-between items-start">
        {/* Rating badge */}
        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm text-xs font-bold text-gray-800">
          <Star className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" />
          <span>{averageRating}</span>
          <span className="text-gray-400">({reviewCount})</span>
        </div>

        {/* Category tag */}
        <span className="bg-slate-900/40 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-white/10">
          <Tag className="h-3 w-3" />
          <span>{business.category?.name || "Services"}</span>
        </span>
      </div>

      {/* Logo & Info Blocks */}
      <div className="px-5 pb-5 pt-0 relative flex-1 flex flex-col">
        {/* Overlapping circular business logo */}
        <div className="absolute -top-10 left-5 h-16 w-16 rounded-xl border-2 border-white bg-white shadow-md overflow-hidden shrink-0">
          <img
            src={getImageUrl(logo)}
            alt={business.name}
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES.LOGO;
            }}
          />
        </div>

        {/* Core details */}
        <div className="mt-8 flex-1">
          <h3 className="text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1">
            <Link href={`/business/${business.id}`}>{business.name}</Link>
          </h3>
          <p className="text-xs font-medium text-gray-500 mb-3">Owner: {business.ownerName}</p>
          
          <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">
            {business.description}
          </p>

          {/* Location & Contact info items */}
          <div className="space-y-1.5 text-xs text-gray-500 mb-4 border-t border-gray-50 pt-3">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              <span className="truncate">
                {business.area?.name ? `${business.area.name}, ` : ""}
                {business.city?.name || "India"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              <span>{business.phone}</span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-2 border-t border-gray-50 flex justify-between items-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            Verified
          </span>
          <Link
            href={`/business/${business.id}`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
          >
            <span>View Profile</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
