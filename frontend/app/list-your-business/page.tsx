"use client";

/**
 * List Your Business Registration Form Component
 * Coordinates inputs, file selection (logo), and dynamic city/area cascades.
 */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Wrench, Briefcase, User, Mail, Phone, MapPin, Tag, FileText, Upload, CheckCircle, AlertCircle } from "lucide-react";

import { categoryService } from "../../services/category";
import { cityService } from "../../services/city";
import { areaService } from "../../services/area";
import { businessService } from "../../services/business";
import { Category, City, Area } from "../../types";

export default function ListYourBusiness() {
  const router = useRouter();

  // Dynamic selector arrays
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);

  // Form input states
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [cityId, setCityId] = useState("");
  const [areaId, setAreaId] = useState("");
  
  // File upload states
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  // Status states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Check login on load and fetch dropdown metadata
  useEffect(() => {
    const token = localStorage.getItem("todayfix_token");
    if (!token) {
      alert("You must be logged in to list your business.");
      router.push("/login");
      return;
    }

    const fetchMetadata = async () => {
      try {
        const [categoriesRes, citiesRes] = await Promise.all([
          categoryService.getCategories(),
          cityService.getCities(),
        ]);
        setCategories(categoriesRes.data || []);
        setCities(citiesRes.data || []);
      } catch (err) {
        console.error("Failed to load selectors metadata:", err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch areas dynamically when city changes
  useEffect(() => {
    const fetchAreas = async () => {
      if (cityId) {
        try {
          const areasRes = await areaService.getAreas(Number(cityId));
          setAreas(areasRes.data || []);
        } catch (err) {
          console.error("Areas fetch error:", err);
        }
      } else {
        setAreas([]);
        setAreaId("");
      }
    };
    fetchAreas();
  }, [cityId]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !ownerName || !email || !phone || !description || !address || !categoryId || !cityId || !areaId) {
      setError("Please fill in all form details.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess(false);

      // Create FormData payload for multipart file upload
      const formData = new FormData();
      formData.append("name", name);
      formData.append("ownerName", ownerName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("description", description);
      formData.append("address", address);
      formData.append("categoryId", categoryId);
      formData.append("cityId", cityId);
      formData.append("areaId", areaId);

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      await businessService.createBusiness(formData);
      setSuccess(true);
      
      // Scroll to top to show success banner
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      console.error("Create listing submission error:", err);
      setError(err.response?.data?.message || "Failed to submit business listing details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      
      {success ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle className="h-16 w-16 text-emerald-500 animate-bounce" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Listing Submitted!</h2>
          <p className="text-gray-500 text-sm max-w-md mx-auto leading-relaxed">
            Your business listing <strong className="text-gray-800">{name}</strong> has been successfully registered. 
            It is currently pending approval by system administrators. You will be notified once it is approved and active for public view.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/profile"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/"
              className="border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold text-sm px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Return Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 sm:p-10 rounded-2xl border border-gray-100 shadow-xl space-y-8">
          
          {/* Form Header */}
          <div className="pb-6 border-b border-gray-100">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Business</h1>
            <p className="text-gray-400 mt-1 text-sm">Register your supplier or service outlet on TodayFix.in</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Core Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Business Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-gray-400" />
                  <span>Business Name</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apollo Diagnostics"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>

              {/* Owner Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-gray-400" />
                  <span>Owner Name</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Contact details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Email Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. contact@apollo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>

              {/* Telephone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-gray-400" />
                  <span>Phone Number</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Categories & Cities Cascades */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-gray-400" />
                  <span>Category</span>
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* City */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  <span>City</span>
                </label>
                <select
                  required
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
                >
                  <option value="">Select City</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>

              {/* Area */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  <span>Area</span>
                </label>
                <select
                  required
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  disabled={!cityId}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <option value="">Select Area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>{area.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-gray-400" />
                <span>Office/Shop Address Details</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Shop 24, Link Road Market"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-gray-400" />
                <span>Business Description</span>
              </label>
              <textarea
                required
                rows={4}
                placeholder="Describe your services, products, specialties, and years of experience..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors resize-none"
              ></textarea>
            </div>

            {/* Logo Upload Block */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Business Logo Upload</label>
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50">
                {logoPreview ? (
                  <div className="flex flex-col items-center gap-2">
                    <img src={logoPreview} alt="logo-preview" className="h-20 w-20 object-cover rounded-xl border border-gray-100 shadow" />
                    <button
                      type="button"
                      onClick={() => {
                        setLogoFile(null);
                        setLogoPreview("");
                      }}
                      className="text-xs font-bold text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Remove Logo
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center gap-1 cursor-pointer">
                    <Upload className="h-8 w-8 text-blue-500 animate-bounce" />
                    <span className="text-xs font-bold text-blue-600 hover:text-blue-800 mt-2">Click to Upload Logo File</span>
                    <span className="text-[10px] text-gray-400">PNG, JPG or WEBP (Max 5MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Submit buttons */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 shadow-md shadow-blue-100 cursor-pointer"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                <>
                  <Briefcase className="h-5 w-5" />
                  <span>Register Business Listing</span>
                </>
              )}
            </button>

          </form>
        </div>
      )}
    </div>
  );
}
