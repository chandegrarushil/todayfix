"use client";

/**
 * Business Listings Page Component
 * Handles searching, listing filters, cascading area dropdowns, and grid displays.
 */

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, MapPin, Grid, Tag, SlidersHorizontal, ShieldAlert, PlusCircle } from "lucide-react";

import { categoryService } from "../../services/category";
import { cityService } from "../../services/city";
import { areaService } from "../../services/area";
import { businessService } from "../../services/business";
import { Category, City, Area, Business } from "../../types";
import BusinessCard from "../../components/BusinessCard";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // API states
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Input states synchronized with searchParams
  const [filterCity, setFilterCity] = useState(searchParams.get("cityId") || "");
  const [filterArea, setFilterArea] = useState(searchParams.get("areaId") || "");
  const [filterCategory, setFilterCategory] = useState(searchParams.get("categoryId") || "");
  const [filterKeyword, setFilterKeyword] = useState(searchParams.get("keyword") || "");

  // Fetch lists on load
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [categoriesRes, citiesRes] = await Promise.all([
          categoryService.getCategories(),
          cityService.getCities(),
        ]);
        setCategories(categoriesRes.data || []);
        setCities(citiesRes.data || []);
      } catch (err) {
        console.error("Metadata fetch error:", err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch areas dynamically when city selection changes
  useEffect(() => {
    const fetchAreas = async () => {
      if (filterCity) {
        try {
          const areasRes = await areaService.getAreas(Number(filterCity));
          setAreas(areasRes.data || []);
        } catch (err) {
          console.error("Areas fetch error:", err);
        }
      } else {
        setAreas([]);
        setFilterArea("");
      }
    };
    fetchAreas();
  }, [filterCity]);

  // Query database for listings on filter changes
  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const filters = {
          cityId: filterCity ? Number(filterCity) : undefined,
          areaId: filterArea ? Number(filterArea) : undefined,
          categoryId: filterCategory ? Number(filterCategory) : undefined,
          keyword: filterKeyword || undefined,
          status: "APPROVED",
        };

        const res = await businessService.getBusinesses(filters);
        setBusinesses(res.data || []);
        setError("");
      } catch (err: any) {
        console.error("Listings fetch error:", err);
        setError("Failed to load business listings.");
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [filterCity, filterArea, filterCategory, filterKeyword]);

  const handleClearFilters = () => {
    setFilterCity("");
    setFilterArea("");
    setFilterCategory("");
    setFilterKeyword("");
    router.push("/business");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Top Heading */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Search Verified Suppliers</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Filter business suppliers and local service experts in your area.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side Filter Panel Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h2 className="font-extrabold text-gray-900 flex items-center gap-2 text-sm tracking-wide uppercase">
              <SlidersHorizontal className="h-4.5 w-4.5 text-blue-600" />
              <span>Filters</span>
            </h2>
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Keyword Search Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-gray-400" />
              <span>Keyword Search</span>
            </label>
            <input
              type="text"
              placeholder="e.g. plumber, repair, clinic..."
              value={filterKeyword}
              onChange={(e) => setFilterKeyword(e.target.value)}
              className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          {/* City Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              <span>Select City</span>
            </label>
            <select
              value={filterCity}
              onChange={(e) => {
                setFilterCity(e.target.value);
                setFilterArea(""); // reset area
              }}
              className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
            >
              <option value="">All Cities</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>{city.name}</option>
              ))}
            </select>
          </div>

          {/* Area Selector (Cascaded) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              <span>Select Area</span>
            </label>
            <select
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
              disabled={!filterCity}
              className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <option value="">{filterCity ? "All Areas" : "Select a city first"}</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>{area.name}</option>
              ))}
            </select>
          </div>

          {/* Category Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-gray-400" />
              <span>Select Category</span>
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Side Listings Grid Block */}
        <div className="lg:col-span-3">
          {error && (
            <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-100 flex items-center gap-2 mb-6 text-sm">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-32">
              <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : businesses.length === 0 ? (
            <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
              <div className="text-gray-400 mb-4 flex justify-center">
                <Search className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">No Listings Found</h3>
              <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">
                We couldn't find any business listings matching your active filters. Try modifying your keyword search or location.
              </p>
              <button
                onClick={handleClearFilters}
                className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm text-gray-500 font-semibold px-1">
                <span>Showing {businesses.length} verified listings</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {businesses.map((biz) => (
                  <BusinessCard key={biz.id} business={biz} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BusinessListings() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
