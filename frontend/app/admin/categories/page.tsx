"use client";

/**
 * Admin Categories Management Component
 * Renders categories list, and allows administrators to add or delete records.
 */

import React, { useEffect, useState } from "react";
import { Grid, PlusCircle, Trash2, Tag, Wrench, Lightbulb, Sparkles, Tv, Hammer, Paintbrush } from "lucide-react";
import { categoryService } from "../../../services/category";
import { Category } from "../../../types";

// Helper to resolve icon display
const getIconIndicator = (iconName: string) => {
  switch (iconName) {
    case "Wrench": return <Wrench className="h-4 w-4" />;
    case "Lightbulb": return <Lightbulb className="h-4 w-4" />;
    case "Sparkles": return <Sparkles className="h-4 w-4" />;
    case "Tv": return <Tv className="h-4 w-4" />;
    case "Hammer": return <Hammer className="h-4 w-4" />;
    case "Paintbrush": return <Paintbrush className="h-4 w-4" />;
    default: return <Tag className="h-4 w-4" />;
  }
};

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Form inputs
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("Wrench");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await categoryService.getCategories();
      setCategories(res.data || []);
    } catch (err) {
      console.error("Fetch categories admin error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !icon) {
      setError("Please fill in category name.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await categoryService.createCategory({ name, icon });
      setName("");
      setIcon("Wrench");
      alert("Category created successfully.");
      loadCategories(); // reload
    } catch (err: any) {
      console.error("Create category error:", err);
      setError(err.response?.data?.message || "Failed to create category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this category? All businesses in this category will be updated.");
    if (!confirmDelete) return;

    try {
      await categoryService.deleteCategory(id);
      alert("Category deleted successfully.");
      loadCategories(); // reload
    } catch (err: any) {
      console.error("Delete category error:", err);
      alert(err.response?.data?.message || "Failed to delete category.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Left side: Add Category Form Panel (1 Col) */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
            <PlusCircle className="h-4.5 w-4.5 text-blue-600" />
            <span>Add Category</span>
          </h2>

          <form onSubmit={handleAddCategory} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Plumbing Fix"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Icon select */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Category Icon</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
              >
                <option value="Wrench">Wrench (Plumbing)</option>
                <option value="Lightbulb">Lightbulb (Electrician)</option>
                <option value="Sparkles">Sparkles (Cleaning)</option>
                <option value="Tv">Tv (Appliances)</option>
                <option value="Hammer">Hammer (Carpentry)</option>
                <option value="Paintbrush">Paintbrush (Painting)</option>
                <option value="Tag">Tag (Default)</option>
              </select>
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
                <span>Register Category</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right side: Categories Table Grid (2 Cols) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
            <Grid className="h-4.5 w-4.5 text-blue-600" />
            <span>Manage Categories</span>
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : categories.length === 0 ? (
            <p className="text-gray-400 italic text-sm text-center py-10">No categories created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-50">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Icon</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Category Name</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">URL Slug</th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-50 text-sm text-gray-700">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-blue-600">
                        <div className="p-2 bg-blue-50 rounded-lg w-fit">{getIconIndicator(cat.icon)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-800">{cat.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-gray-400">{cat.slug}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold">
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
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
