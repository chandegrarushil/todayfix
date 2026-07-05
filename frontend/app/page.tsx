"use client";

/**
 * TodayFix.in Homepage Component
 * Contains Hero Search panel, popular tags, stats, featured categories/businesses,
 * customer testimonials, and registration call-to-actions.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Grid,
  ShieldCheck,
  Users,
  Compass,
  FileText,
  Star,
  ArrowRight,
  TrendingUp,
  PlusCircle,
  Wrench,
  Lightbulb,
  Sparkles,
  Tv,
  Hammer,
  Paintbrush
} from "lucide-react";

import { categoryService } from "../services/category";
import { cityService } from "../services/city";
import { businessService } from "../services/business";
import { Category, City, Business } from "../types";
import { POPULAR_KEYWORDS, TAGLINE } from "../constants";
import BusinessCard from "../components/BusinessCard";

// Map Lucide icons dynamically from categories table
const getCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case "Wrench": return <Wrench className="h-6 w-6" />;
    case "Lightbulb": return <Lightbulb className="h-6 w-6" />;
    case "Sparkles": return <Sparkles className="h-6 w-6" />;
    case "Tv": return <Tv className="h-6 w-6" />;
    case "Hammer": return <Hammer className="h-6 w-6" />;
    case "Paintbrush": return <Paintbrush className="h-6 w-6" />;
    default: return <Grid className="h-6 w-6" />;
  }
};

export default function Home() {
  const router = useRouter();

  // API loading & data states
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [featuredBusinesses, setFeaturedBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search input states
  const [searchCity, setSearchCity] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  // Fetch index assets on mount
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [categoriesRes, citiesRes, businessesRes] = await Promise.all([
          categoryService.getCategories(),
          cityService.getCities(),
          businessService.getBusinesses({ status: "APPROVED" }),
        ]);

        setCategories(categoriesRes.data || []);
        setCities(citiesRes.data || []);
        
        // Take first 3 approved listings as featured
        setFeaturedBusinesses((businessesRes.data || []).slice(0, 3));
        setError("");
      } catch (err: any) {
        console.error("Home Data Fetch Error:", err);
        setError("Failed to load content. Please check if the backend server is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Form submission search routing
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    if (searchCity) queryParams.set("cityId", searchCity);
    if (searchCategory) queryParams.set("categoryId", searchCategory);
    if (searchKeyword) queryParams.set("keyword", searchKeyword);
    
    router.push(`/business?${queryParams.toString()}`);
  };

  const handlePopularSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    router.push(`/business?keyword=${encodeURIComponent(keyword)}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 text-white py-20 px-4 md:py-28 overflow-hidden">
        {/* Abstract background blobs */}
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute -top-10 -left-10 h-72 w-72 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-blue-300 blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="bg-white/10 backdrop-blur-md text-blue-100 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full border border-white/20">
              India's Trustworthy Service Marketplace
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-6 text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none max-w-4xl"
          >
            Find Trusted Suppliers & Services Across India
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-base sm:text-lg md:text-xl text-blue-100/90 max-w-2xl font-light"
          >
            {TAGLINE}
          </motion.p>

          {/* Search Card Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full max-w-4xl mt-10 bg-white p-4 sm:p-5 rounded-2xl sm:rounded-full shadow-2xl text-slate-800 glass-card"
          >
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-2 items-center">
              {/* City Selection */}
              <div className="sm:col-span-3 flex items-center gap-2 border-b sm:border-b-0 sm:border-r border-gray-200 pb-2 sm:pb-0 sm:pr-3">
                <MapPin className="h-5 w-5 text-blue-500 shrink-0" />
                <select
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-gray-700 font-semibold cursor-pointer"
                >
                  <option value="">All Cities</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>

              {/* Category Selection */}
              <div className="sm:col-span-4 flex items-center gap-2 border-b sm:border-b-0 sm:border-r border-gray-200 pb-2 sm:pb-0 sm:pr-3">
                <Grid className="h-5 w-5 text-blue-500 shrink-0" />
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-gray-700 font-semibold cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Keyword text search */}
              <div className="sm:col-span-3 flex items-center gap-2 pb-2 sm:pb-0">
                <Search className="h-5 w-5 text-blue-500 shrink-0" />
                <input
                  type="text"
                  placeholder="e.g. plumbing, AC repair..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none text-gray-700 placeholder-gray-400 font-medium"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="sm:col-span-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 px-6 rounded-xl sm:rounded-full flex items-center justify-center gap-1.5 transition-smooth shadow-md shadow-blue-200 cursor-pointer"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
            </form>
          </motion.div>

          {/* Popular Searches */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-6 flex flex-wrap gap-2.5 items-center justify-center text-xs sm:text-sm text-blue-100"
          >
            <span className="flex items-center gap-1 font-semibold">
              <TrendingUp className="h-4 w-4 text-blue-200" />
              <span>Popular Searches:</span>
            </span>
            {POPULAR_KEYWORDS.map((kw) => (
              <button
                key={kw}
                onClick={() => handlePopularSearch(kw)}
                className="bg-white/10 hover:bg-white/20 transition-colors px-3 py-1 rounded-full text-xs font-medium cursor-pointer border border-white/5"
              >
                {kw}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* API Connection Warning / Error Banner */}
      {error && (
        <div className="bg-amber-50 border-y border-amber-200 py-3 text-center text-sm text-amber-800 font-semibold flex items-center justify-center gap-2">
          <ShieldCheck className="h-5 w-5 text-amber-500 animate-pulse" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Statistical Info counter */}
      <section className="bg-white py-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 border-r border-gray-50 last:border-0">
              <div className="text-3xl font-black text-blue-600 tracking-tight">5,000+</div>
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Verified Suppliers</div>
            </div>
            <div className="p-4 border-r border-gray-50 last:border-0">
              <div className="text-3xl font-black text-blue-600 tracking-tight">30+</div>
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Service Categories</div>
            </div>
            <div className="p-4 border-r border-gray-50 last:border-0">
              <div className="text-3xl font-black text-blue-600 tracking-tight">50+</div>
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Cities Across India</div>
            </div>
            <div className="p-4 last:border-0">
              <div className="text-3xl font-black text-blue-600 tracking-tight">10,000+</div>
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Happy Inquiries</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Categories Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Featured Service Categories</h2>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              Explore trusted professional service partners selected in our top categories.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              {categories.map((cat, idx) => (
                <motion.div
                  key={cat.id}
                  whileHover={{ y: -4, scale: 1.02 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link
                    href={`/business?categoryId=${cat.id}`}
                    className="flex flex-col items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-smooth text-center group h-full"
                  >
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      {getCategoryIcon(cat.icon)}
                    </div>
                    <h3 className="mt-4 font-bold text-gray-800 text-sm tracking-tight line-clamp-1">{cat.name}</h3>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1.5">
                      {cat._count?.businesses ?? 0} Listings
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Businesses Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Featured Service Suppliers</h2>
              <p className="text-gray-500 mt-2 text-sm">
                Connect with highly-rated partners verified by our directories.
              </p>
            </div>
            <Link
              href="/business"
              className="hidden sm:flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold text-sm tracking-tight transition-colors"
            >
              <span>Explore All Listings</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : featuredBusinesses.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl bg-gray-50">
              <p className="text-gray-500 text-sm">No businesses registered yet.</p>
              <Link
                href="/list-your-business"
                className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold mt-4 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Add First Listing</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredBusinesses.map((biz) => (
                <BusinessCard key={biz.id} business={biz} />
              ))}
            </div>
          )}
          
          <div className="sm:hidden text-center mt-8">
            <Link
              href="/business"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold text-sm"
            >
              <span>Explore All Listings</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Customer Testimonials</h2>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              Read how consumers find local plumber support, cleaner units, and appliance technicians.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex gap-1 mb-4 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400" />)}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                "Finding a leak fixer in Bandra was so painful until I tried TodayFix. I booked a plumber who arrived in 30 minutes. Exceptional service!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600 text-sm">
                  AR
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Aditya Roy</h4>
                  <span className="text-xs text-gray-400">Customer from Mumbai</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex gap-1 mb-4 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400" />)}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                "SuperClean deep cleaning was amazing! I contacted them through the directory form. They sent a quote instantly and cleaned my house on Sunday."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600 text-sm">
                  NP
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Neha Patel</h4>
                  <span className="text-xs text-gray-400">Home Owner from Delhi</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative">
              <div className="flex gap-1 mb-4 text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400" />)}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                "I am a carpentry business owner and registering my listing on TodayFix.in boosted my local sales. I receive 3 to 5 enquiries every single week!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600 text-sm">
                  VM
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Vikram Mehta</h4>
                  <span className="text-xs text-gray-400">Business Partner, Whitefield</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CTA Marketing Banner */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 px-4 text-center relative overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">List Your Business on TodayFix & Grow</h2>
          <p className="text-blue-100 mt-4 text-base sm:text-lg max-w-2xl mx-auto font-light leading-relaxed">
            Are you a service supplier or product dealer? Register your business today to get verified and start receiving direct consumer enquiries in your local area.
          </p>
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <Link
              href="/list-your-business"
              className="bg-white text-blue-600 font-bold px-8 py-3 rounded-full hover:bg-gray-100 transition-smooth shadow-lg shadow-black/10 cursor-pointer"
            >
              Get Started Now
            </Link>
            <Link
              href="/business"
              className="bg-transparent border border-white/30 text-white font-bold px-8 py-3 rounded-full hover:bg-white/10 transition-smooth cursor-pointer"
            >
              Search Suppliers
            </Link>
          </div>
        </div>
      </section>
      
    </div>
  );
}
