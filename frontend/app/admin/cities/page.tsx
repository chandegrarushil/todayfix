"use client";

/**
 * Admin Cities Management Component
 * Renders cities list, and allows administrators to add or delete records.
 */

import React, { useEffect, useState } from "react";
import { MapPin, PlusCircle, Trash2 } from "lucide-react";
import { cityService } from "../../../services/city";
import { areaService } from "../../../services/area";
import { City } from "../../../types";

export default function AdminCities() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);

  // City Form input
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Area Form input
  const [areaName, setAreaName] = useState("");
  const [areaCityId, setAreaCityId] = useState("");
  const [areaSubmitting, setAreaSubmitting] = useState(false);
  const [areaError, setAreaError] = useState("");

  const loadCities = async () => {
    try {
      setLoading(true);
      const res = await cityService.getCities();
      setCities(res.data || []);
    } catch (err) {
      console.error("Fetch cities admin error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCities();
  }, []);

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError("Please fill in city name.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await cityService.createCity({ name });
      setName("");
      alert("City created successfully.");
      loadCities(); // reload
    } catch (err: any) {
      console.error("Create city error:", err);
      setError(err.response?.data?.message || "Failed to create city.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaName || !areaCityId) {
      setAreaError("Please fill in area name and select a city.");
      return;
    }

    try {
      setAreaSubmitting(true);
      setAreaError("");
      await areaService.createArea({ name: areaName, cityId: Number(areaCityId) });
      setAreaName("");
      alert("Area created successfully.");
      loadCities(); // reload to update area count
    } catch (err: any) {
      console.error("Create area error:", err);
      setAreaError(err.response?.data?.message || "Failed to create area.");
    } finally {
      setAreaSubmitting(false);
    }
  };

  const handleDeleteCity = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this city? All areas and business listings within this city will be deleted permanently!");
    if (!confirmDelete) return;

    try {
      await cityService.deleteCity(id);
      alert("City deleted successfully.");
      loadCities(); // reload
    } catch (err: any) {
      console.error("Delete city error:", err);
      alert(err.response?.data?.message || "Failed to delete city.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left side: Add City Form Panel (1 Col) */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
            <PlusCircle className="h-4.5 w-4.5 text-blue-600" />
            <span>Add City</span>
          </h2>

          <form onSubmit={handleAddCity} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">City Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Mumbai"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-4 cursor-pointer"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
              ) : (
                <span>Register City</span>
              )}
            </button>
          </form>
        </div>

        {/* Add Area Form Panel */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
            <PlusCircle className="h-4.5 w-4.5 text-blue-600" />
            <span>Add Area</span>
          </h2>

          <form onSubmit={handleAddArea} className="space-y-4">
            {areaError && (
              <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold">
                {areaError}
              </div>
            )}

            {/* Parent City Selector */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Parent City</label>
              <select
                required
                value={areaCityId}
                onChange={(e) => setAreaCityId(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
              >
                <option value="">Choose City</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>{city.name}</option>
                ))}
              </select>
            </div>

            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Area Locality Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Bandra West"
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={areaSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-4 cursor-pointer"
            >
              {areaSubmitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
              ) : (
                <span>Register Area</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right side: Cities Table Grid (2 Cols) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
            <MapPin className="h-4.5 w-4.5 text-blue-600" />
            <span>Manage Cities</span>
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : cities.length === 0 ? (
            <p className="text-gray-400 italic text-sm text-center py-10">No cities created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-50">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">City Name</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">URL Slug</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Areas Count</th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-50 text-sm text-gray-700">
                  {cities.map((city) => (
                    <tr key={city.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-800 flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-blue-500 shrink-0" />
                        <span>{city.name}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-gray-400">{city.slug}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-semibold">{city.areas?.length || 0} Areas</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold">
                        <button
                          onClick={() => handleDeleteCity(city.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-xl border border-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
