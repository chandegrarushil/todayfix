"use client";

/**
 * Categories Index Page Component
 * Renders all available service categories with modern icons and vendor counts.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wrench,
  Lightbulb,
  Sparkles,
  Tv,
  Hammer,
  Paintbrush,
  Tag,
  ArrowRight,
  Grid
} from "lucide-react";

import { categoryService } from "../../services/category";
import { Category } from "../../types";

const getIconIndicator = (iconName: string) => {
  switch (iconName) {
    case "Wrench": return <Wrench className="h-6 w-6" />;
    case "Lightbulb": return <Lightbulb className="h-6 w-6" />;
    case "Sparkles": return <Sparkles className="h-6 w-6" />;
    case "Tv": return <Tv className="h-6 w-6" />;
    case "Hammer": return <Hammer className="h-6 w-6" />;
    case "Paintbrush": return <Paintbrush className="h-6 w-6" />;
    default: return <Tag className="h-6 w-6" />;
  }
};

const getDummyVendorText = (name: string) => {
  switch (name.toLowerCase()) {
    case "plumbing": return "1,200+ Vendors";
    case "electricians": return "980+ Vendors";
    case "cleaning": return "650+ Professionals";
    case "appliances": return "800+ Services";
    case "carpentry": return "450+ Carpenters";
    case "painting": return "300+ Contractors";
    default: return "Browse listings";
  }
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await categoryService.getCategories();
        setCategories(res.data || []);
      } catch (err) {
        console.error("Categories page load error:", err);
        setError("Failed to load business service categories.");
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      
      {/* Page header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="bg-blue-50 text-blue-600 text-xs font-extrabold uppercase px-3 py-1 rounded-full border border-blue-100 tracking-wider">
          Explore Services
        </span>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight sm:text-5xl">
          Browse by Business Categories
        </h1>
        <p className="text-gray-500 text-base leading-relaxed">
          Find top-rated professionals, retail distributors, and custom service providers mapped across core utility domains.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-100 text-sm font-semibold max-w-lg mx-auto text-center">
          {error}
        </div>
      )}

      {/* Categories grid */}
      {categories.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm italic">No categories found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/business?categoryId=${cat.id}`}
              className="bg-white border border-gray-100 hover:border-blue-100 hover:shadow-lg rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div className="space-y-4">
                {/* Icon Circle */}
                <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl w-fit group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                  {getIconIndicator(cat.icon)}
                </div>

                {/* Details */}
                <div>
                  <h3 className="font-extrabold text-gray-900 text-lg tracking-tight group-hover:text-blue-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">
                    {getDummyVendorText(cat.name)}
                  </p>
                </div>
              </div>

              {/* View Arrow link */}
              <div className="flex items-center gap-1 text-xs font-bold text-blue-600 mt-6 group-hover:gap-2 transition-all">
                <span>View Listings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}
