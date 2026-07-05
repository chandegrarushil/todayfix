"use client";

/**
 * Login Page Component
 * Handles user login form validation, token caching, and session redirects.
 */

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Wrench, Mail, Lock, LogIn, AlertCircle } from "lucide-react";
import { authService } from "../../services/auth";
import { SITE_NAME } from "../../constants";

export default function Login() {
  const router = useRouter();

  // Input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("todayfix_token");
    if (token) {
      router.push("/profile");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      const res = await authService.login({ email, password });

      // Cache token and user details
      localStorage.setItem("todayfix_token", res.token);
      localStorage.setItem("todayfix_user", JSON.stringify(res.user));

      // Trigger custom storage event to update Navbar state
      window.dispatchEvent(new Event("storage"));

      // Dynamically redirect based on account role
      if (res.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/profile");
      }
    } catch (err: any) {
      console.error("Login submission error:", err);
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setMessage("For security, password resets are moderated. Please contact admin@todayfix.in to reset your account password.");
    setError("");
  };

  return (
    <div className="flex-grow flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-white p-8 rounded-2xl border border-gray-100 shadow-xl space-y-6"
      >
        
        {/* Logo and Headings */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-1 text-2xl font-black text-blue-600 tracking-tight justify-center">
            <span>TodayFix<span className="text-gray-900">.in</span></span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Welcome Back</h2>
          <p className="text-sm text-gray-400 font-medium">Access your TodayFix.in directory account</p>
        </div>

        {/* Warning messages */}
        {error && (
          <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="bg-blue-50 text-blue-800 px-4 py-2.5 rounded-xl border border-blue-100 text-xs font-semibold">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-50 border border-gray-100 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-gray-100 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-6 cursor-pointer"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <LogIn className="h-4.5 w-4.5" />
                <span>Log In</span>
              </>
            )}
          </button>
        </form>

        <hr className="border-gray-100" />

        {/* Redirect sign-up link */}
        <p className="text-center text-sm text-gray-500 font-semibold">
          Don't have a TodayFix account?{" "}
          <Link href="/register" className="text-blue-600 hover:underline font-bold">
            Create Account
          </Link>
        </p>

      </motion.div>
    </div>
  );
}
