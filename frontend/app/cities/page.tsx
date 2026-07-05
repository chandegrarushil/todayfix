"use client";

/**
 * Cities Index Page Component
 * Renders supported cities list with interactive cards and sublocality indexes.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, ArrowRight, Building } from "lucide-react";

import { cityService } from "../../services/city";
import { City } from "../../types";

export default function CitiesPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        const res = await cityService.getCities();
        setCities(res.data || []);
      } catch (err) {
        console.error("Cities page load error:", err);
        setError("Failed to load supported cities.");
      } finally {
        setLoading(false);
      }
    };
    fetchCities();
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
          Supported Regions
        </span>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight sm:text-5xl">
          Browse by Supported Cities
        </h1>
        <p className="text-gray-500 text-base leading-relaxed">
          Find qualified local professionals and supplier outlets across India's primary metros and regional commerce hubs.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-100 text-sm font-semibold max-w-lg mx-auto text-center">
          {error}
        </div>
      )}

      {/* Cities list grid */}
      {cities.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm italic">No cities supported yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((city) => {
            const areaCount = city.areas?.length || 0;
            return (
              <Link
                key={city.id}
                href={`/business?cityId=${city.id}`}
                className="bg-white border border-gray-100 hover:border-blue-100 hover:shadow-lg rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
              >
                <div className="space-y-4">
                  {/* Icon Block */}
                  <div className="flex items-center justify-between">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                      <Navigation className="h-3 w-3" />
                      <span>{areaCount} Localities</span>
                    </span>
                  </div>

                  {/* Title & info */}
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-xl tracking-tight group-hover:text-blue-600 transition-colors">
                      {city.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium mt-1">
                      Locate service providers and businesses in {city.name} metro.
                    </p>
                  </div>

                  {/* Sub-areas preview badges list */}
                  {city.areas && city.areas.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {city.areas.slice(0, 3).map((area) => (
                        <span
                          key={area.id}
                          className="bg-slate-50 border border-gray-100 text-gray-500 text-[9px] font-bold px-2 py-0.5 rounded-full"
                        >
                          {area.name}
                        </span>
                      ))}
                      {city.areas.length > 3 && (
                        <span className="text-[9px] text-gray-400 font-semibold pt-0.5">
                          +{city.areas.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* View listings link */}
                <div className="flex items-center gap-1 text-xs font-bold text-blue-600 mt-6 group-hover:gap-2 transition-all border-t border-gray-50 pt-4">
                  <Building className="h-3.5 w-3.5" />
                  <span>Browse Providers</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-auto" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

    </div>
  );
}
