"use client";

/**
 * Premium SaaS-style User Profile & Listings Dashboard
 * Responsive interface similar to Clerk, Stripe, Vercel, and GitHub.
 */

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User as UserIcon,
  Phone,
  Mail,
  PlusCircle,
  Briefcase,
  Trash2,
  ExternalLink,
  MapPin,
  Globe,
  FileText,
  Camera,
  Check,
  Calendar,
  AlertCircle,
  Save,
  X,
  Sparkles,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

import { authService } from "../../services/auth";
import { businessService } from "../../services/business";
import { User } from "../../types";

export default function Profile() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile data state
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Controlled form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [pincode, setPincode] = useState("");
  const [bio, setBio] = useState("");

  // Photo upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  // UX states
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [saveSuccess, setSaveSuccess] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  // Fetch profile from backend
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await authService.getProfile();
      const u = res.user;
      setUser(u);
      
      // Prefill fields
      setName(u.name || "");
      setEmail(u.email || "");
      setPhone(u.phone || "");
      setCity(u.city || "");
      setState(u.state || "");
      setCountry(u.country || "");
      setPincode(u.pincode || "");
      setBio(u.bio || "");
      
      if (u.photoUrl) {
        const fullUrl = u.photoUrl.startsWith("http")
          ? u.photoUrl
          : `http://localhost:5000${u.photoUrl}`;
        setPhotoPreview(fullUrl);
      } else {
        setPhotoPreview(null);
      }
      
      setError("");
    } catch (err: any) {
      console.error("Profile load error:", err);
      setError("Session expired or unauthorized. Please log in.");
      localStorage.removeItem("todayfix_token");
      localStorage.removeItem("todayfix_user");
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("todayfix_token");
    if (!token) {
      router.push("/login");
    } else {
      fetchProfile();
    }
  }, []);

  // Calculate dynamic completion score based on field weights (Total: 100)
  const calculateCompletion = () => {
    if (!user) return 0;
    
    // Define evaluation criteria
    const criteria = [
      { check: name.trim().length > 0, weight: 15 },
      { check: email.trim().length > 0, weight: 15 },
      { check: phone.trim().length > 0, weight: 15 },
      { check: (photoPreview !== null && !removePhoto), weight: 15 },
      { check: city.trim().length > 0, weight: 10 },
      { check: state.trim().length > 0, weight: 10 },
      { check: country.trim().length > 0, weight: 10 },
      { check: pincode.trim().length > 0, weight: 5 },
      { check: bio.trim().length > 0, weight: 5 },
    ];

    return criteria.reduce((score, item) => (item.check ? score + item.weight : score), 0);
  };

  // Format date for "Member Since"
  const getMemberSince = () => {
    if (!user || !user.createdAt) return "Member Since Jan 2026";
    try {
      const d = new Date(user.createdAt);
      const month = d.toLocaleDateString("en-US", { month: "short" });
      const year = d.getFullYear();
      return `Member Since ${month} ${year}`;
    } catch {
      return "Member Since Jan 2026";
    }
  };

  // Form field reset
  const handleCancel = () => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setCity(user.city || "");
    setState(user.state || "");
    setCountry(user.country || "");
    setPincode(user.pincode || "");
    setBio(user.bio || "");
    setRemovePhoto(false);
    setSelectedFile(null);
    setFormErrors({});
    setSaveSuccess("");
    setSaveError("");

    if (user.photoUrl) {
      const fullUrl = user.photoUrl.startsWith("http")
        ? user.photoUrl
        : `http://localhost:5000${user.photoUrl}`;
      setPhotoPreview(fullUrl);
    } else {
      setPhotoPreview(null);
    }
  };

  // Photo select handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds the 5MB maximum limit.");
        return;
      }
      setSelectedFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setRemovePhoto(false);
    }
  };

  // Remove photo handler
  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Form submission & validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    // 1. Validation Rules
    if (!name.trim()) {
      errors.name = "Full name is required";
    }
    if (!phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^\d{10}$/.test(phone.trim())) {
      errors.phone = "Phone number must be exactly 10 digits";
    }
    if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      errors.pincode = "Pincode must be exactly 6 digits";
    }
    if (bio.trim() && bio.length > 200) {
      errors.bio = "Bio cannot exceed 200 characters";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSaveError("Please resolve the validation errors before saving.");
      return;
    }

    setFormErrors({});
    setSaveError("");
    setSaveSuccess("");
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("phone", phone.trim());
      formData.append("city", city.trim());
      formData.append("state", state.trim());
      formData.append("country", country.trim());
      formData.append("pincode", pincode.trim());
      formData.append("bio", bio.trim());

      if (selectedFile) {
        formData.append("photo", selectedFile);
      }
      if (removePhoto) {
        formData.append("removePhoto", "true");
      }

      const res = await authService.updateProfile(formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Update cached session user storage
      localStorage.setItem("todayfix_user", JSON.stringify(res.user));
      setSaveSuccess("Your profile changes have been saved successfully.");
      
      // Clear files
      setSelectedFile(null);
      
      // Reload profile
      await fetchProfile();
    } catch (err: any) {
      console.error("Save profile error:", err);
      setSaveError(err.response?.data?.message || "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteListing = async (id: number) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this business listing permanently? This cannot be undone."
    );
    if (!confirmDelete) return;

    try {
      await businessService.deleteBusiness(id);
      alert("Business listing deleted successfully.");
      fetchProfile();
    } catch (err: any) {
      console.error("Delete listing error:", err);
      alert(err.response?.data?.message || "Failed to delete listing.");
    }
  };

  if (loading && !user) {
    return (
      <div className="flex justify-center items-center py-48 bg-slate-50 flex-grow">
        <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !user) {
    return null;
  }

  const completionPercent = calculateCompletion();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* 1. Header Profile Banner (Premium SaaS layout) */}
        <div className="relative bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6 mb-8">
          {/* Decorative subtle background gradient mesh */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-50/40 via-transparent to-indigo-50/30 pointer-events-none" />

          {/* User Info Row */}
          <div className="relative flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="relative group">
              <img
                src={photoPreview || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop"}
                alt={user.name}
                className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-md bg-slate-100"
              />
              <div className="absolute inset-0 rounded-full border border-blue-600/10 pointer-events-none" />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">{user.name}</h1>
                <span className="inline-flex self-center items-center gap-1 bg-blue-50 text-blue-600 text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border border-blue-100">
                  <ShieldCheck className="h-3 w-3" />
                  <span>{user.role}</span>
                </span>
              </div>
              <p className="text-gray-500 text-sm font-semibold flex items-center justify-center md:justify-start gap-1.5">
                <Mail className="h-4 w-4 text-gray-400" />
                <span>{user.email}</span>
              </p>
              <p className="text-gray-400 text-xs font-bold flex items-center justify-center md:justify-start gap-1.5">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>{getMemberSince()}</span>
              </p>
            </div>
          </div>

          {/* Dynamic Completion Widget */}
          <div className="relative w-full md:w-80 bg-slate-50 border border-gray-100 rounded-2xl p-4 self-center space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                Profile Strength
              </span>
              <span className="font-extrabold text-blue-600 text-sm">{completionPercent}%</span>
            </div>
            
            <div className="h-2 w-full bg-slate-200/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
              Complete your profile to build supplier credibility and get verified faster.
            </p>
          </div>
        </div>

        {/* Success / Error Banners */}
        {saveSuccess && (
          <div className="mb-6 bg-emerald-50 text-emerald-800 px-4 py-3 rounded-2xl border border-emerald-100 text-sm font-semibold flex items-center gap-2.5 animate-fadeIn">
            <Check className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}
        {saveError && (
          <div className="mb-6 bg-red-50 text-red-800 px-4 py-3 rounded-2xl border border-red-100 text-sm font-semibold flex items-center gap-2.5 animate-fadeIn">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* 2. Main Columns Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (1 Col): Photo Management & Completion Score details */}
          <div className="space-y-6">
            
            {/* Profile Photo Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6">
              <h2 className="text-sm font-extrabold text-gray-900 tracking-wider uppercase pb-3 border-b border-gray-50 flex items-center gap-2">
                <Camera className="h-4.5 w-4.5 text-blue-600" />
                Profile Picture
              </h2>

              <div className="flex flex-col items-center gap-4 py-3">
                <div className="relative group">
                  <img
                    src={photoPreview || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop"}
                    alt="Preview"
                    className="h-32 w-32 rounded-full object-cover border-4 border-blue-50/5 shadow-inner"
                  />
                  <div className="absolute inset-0 rounded-full border border-gray-200/50 pointer-events-none" />
                </div>

                <div className="flex flex-col w-full gap-2 text-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  
                  <div className="flex gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      {photoPreview && !removePhoto ? "Change Photo" : "Upload Photo"}
                    </button>

                    {photoPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="border border-red-200 hover:bg-red-50 text-red-600 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium mt-1 leading-relaxed">
                    JPG, PNG, or WEBP formats allowed.<br />Maximum file size 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Completion Checklist */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h3 className="text-xs font-extrabold text-gray-400 tracking-wider uppercase flex items-center gap-2">
                Setup Checklist
              </h3>
              
              <div className="divide-y divide-gray-50 text-xs">
                {[
                  { name: "Full Name", filled: name.trim().length > 0, score: "+15%" },
                  { name: "Email Address", filled: email.trim().length > 0, score: "+15%" },
                  { name: "Phone Number", filled: phone.trim().length > 0, score: "+15%" },
                  { name: "Profile Photo", filled: photoPreview !== null && !removePhoto, score: "+15%" },
                  { name: "City Details", filled: city.trim().length > 0, score: "+10%" },
                  { name: "State Details", filled: state.trim().length > 0, score: "+10%" },
                  { name: "Country Details", filled: country.trim().length > 0, score: "+10%" },
                  { name: "Pincode Details", filled: pincode.trim().length > 0, score: "+5%" },
                  { name: "Bio / About", filled: bio.trim().length > 0, score: "+5%" },
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-3">
                    <span className="font-semibold text-gray-600 flex items-center gap-2">
                      <div className={`p-0.5 rounded-full ${item.filled ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Check className="h-3 w-3" />
                      </div>
                      <span className={item.filled ? 'line-through text-gray-400' : ''}>{item.name}</span>
                    </span>
                    <span className={`font-bold ${item.filled ? 'text-gray-400' : 'text-blue-600'}`}>
                      {item.filled ? "Completed" : item.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column (2 Cols): Profile Information Form & Directory Listings */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Form card */}
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6">
              <h2 className="text-sm font-extrabold text-gray-900 tracking-wider uppercase pb-3 border-b border-gray-50 flex items-center gap-2">
                <UserIcon className="h-4.5 w-4.5 text-blue-600" />
                Profile Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className={`w-full bg-slate-50 border ${formErrors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200/80 focus:border-blue-500 focus:ring-blue-100'} rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200`}
                    />
                  </div>
                  {formErrors.name && (
                    <p className="text-red-500 text-xs flex items-center gap-1 mt-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{formErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email (Read Only) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email Address (Read Only)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      className="w-full bg-slate-100/80 border border-gray-200 text-gray-400 cursor-not-allowed rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className={`w-full bg-slate-50 border ${formErrors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200/80 focus:border-blue-500 focus:ring-blue-100'} rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200`}
                    />
                  </div>
                  {formErrors.phone && (
                    <p className="text-red-500 text-xs flex items-center gap-1 mt-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{formErrors.phone}</span>
                    </p>
                  )}
                </div>

                {/* City */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Mumbai"
                      className="w-full bg-slate-50 border border-gray-200/80 focus:border-blue-500 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200"
                    />
                  </div>
                </div>

                {/* State */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">State</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Maharashtra"
                      className="w-full bg-slate-50 border border-gray-200/80 focus:border-blue-500 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Country */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Country</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. India"
                      className="w-full bg-slate-50 border border-gray-200/80 focus:border-blue-500 focus:ring-blue-100 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Pincode */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pincode</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="e.g. 400001"
                      className={`w-full bg-slate-50 border ${formErrors.pincode ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200/80 focus:border-blue-500 focus:ring-blue-100'} rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200`}
                    />
                  </div>
                  {formErrors.pincode && (
                    <p className="text-red-500 text-xs flex items-center gap-1 mt-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{formErrors.pincode}</span>
                    </p>
                  )}
                </div>

                {/* Bio (Occupies 2 columns on md/lg) */}
                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Bio / About Me</label>
                    <span className={`text-[10px] font-bold ${bio.length > 200 ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}>
                      {bio.length} / 200
                    </span>
                  </div>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-400" />
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Write a brief profile description..."
                      rows={4}
                      className={`w-full bg-slate-50 border ${formErrors.bio ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200/80 focus:border-blue-500 focus:ring-blue-100'} rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-4 transition-all duration-200 resize-none`}
                    />
                  </div>
                  {formErrors.bio && (
                    <p className="text-red-500 text-xs flex items-center gap-1 mt-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{formErrors.bio}</span>
                    </p>
                  )}
                </div>

              </div>

              {/* Desktop/Tablet Action Buttons */}
              <div className="hidden md:flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-2.5 border border-gray-200/80 hover:bg-slate-50 text-gray-600 font-extrabold text-xs rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl cursor-pointer shadow-md shadow-blue-100 transition-all flex items-center gap-2 hover:scale-[1.01]"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Mobile Sticky Action Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-slate-100 z-30 shadow-lg flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 py-3 border border-gray-200/80 hover:bg-slate-50 text-gray-600 font-extrabold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving}
                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl cursor-pointer shadow-md shadow-blue-100 transition-all flex items-center justify-center gap-2"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>

            {/* Listings Management Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6">
              <h2 className="text-sm font-extrabold text-gray-900 tracking-wider uppercase pb-3 border-b border-gray-50 flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-blue-600" />
                My Registered Listings ({user.businesses?.length || 0})
              </h2>

              {(!user.businesses || user.businesses.length === 0) ? (
                <div className="text-center py-16 bg-slate-50 border border-dashed border-gray-200/70 rounded-2xl p-6">
                  <p className="text-gray-400 text-xs font-semibold leading-relaxed max-w-xs mx-auto">
                    You have not registered any business listing on TodayFix.in yet. Put your service online to get local client leads!
                  </p>
                  <Link
                    href="/list-your-business"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl inline-flex items-center gap-1.5 mt-5 transition-colors shadow-sm cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>List Your Business Now</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {user.businesses.map((biz) => {
                    const statusColors = {
                      APPROVED: "bg-emerald-50 text-emerald-600 border-emerald-100",
                      PENDING: "bg-amber-50 text-amber-600 border-amber-100",
                      REJECTED: "bg-red-50 text-red-600 border-red-100",
                    };
                    const statusLabel = biz.status;

                    return (
                      <div
                        key={biz.id}
                        className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white"
                      >
                        <div className="space-y-2 w-full">
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-gray-900 text-base leading-tight truncate">{biz.name}</h3>
                            <span
                              className={`border text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                statusColors[biz.status] || "bg-gray-50 border-gray-100 text-gray-500"
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>
                          
                          <p className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wide">
                            {biz.category?.name} • {biz.city?.name}
                          </p>
                          <p className="text-xs text-gray-500 line-clamp-1">
                            {biz.description}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 shrink-0 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                          {biz.status === "APPROVED" && (
                            <Link
                              href={`/business/${biz.id}`}
                              className="flex-1 sm:flex-none bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>View</span>
                            </Link>
                          )}
                          <button
                            onClick={() => handleDeleteListing(biz.id)}
                            className="flex-1 sm:flex-none border border-red-100 text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
