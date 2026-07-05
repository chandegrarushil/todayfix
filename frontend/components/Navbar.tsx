"use client";

/**
 * Premium Navbar Component
 * Displays branding, page routes, and coordinates authentication state toggles.
 */

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Wrench, Menu, X, User, LogOut, LayoutDashboard, PlusCircle, Search, ChevronDown, Settings } from "lucide-react";
import { SITE_NAME } from "../constants";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; role: string; photoUrl?: string | null } | null>(null);
  const [isAdminDropdownOpen, setIsAdminDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Sync authentication state from localStorage on render
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem("todayfix_user");
      const storedToken = localStorage.getItem("todayfix_token");
      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    };

    checkAuth();
    
    // Listen for custom login changes
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, [pathname]); // Refresh on page changes

  // Handle outside click and ESC key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsAdminDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAdminDropdownOpen(false);
        setIsUserDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("todayfix_token");
    localStorage.removeItem("todayfix_user");
    setUser(null);
    setIsOpen(false);
    router.push("/");
    // Trigger global storage update
    window.dispatchEvent(new Event("storage"));
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Categories", href: "/categories" },
    { name: "Cities", href: "/cities" },
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
    { name: "Premium", href: "/premium" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b-2 border-blue-600 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 text-2xl font-black text-blue-600 tracking-tight hover:opacity-90 transition-opacity">
              <span>TodayFix<span className="text-gray-900">.in</span></span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-semibold transition-colors hover:text-blue-600 ${
                    isActive ? "text-blue-600 font-extrabold" : "text-gray-600"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {/* Divider */}
            <span className="h-4 w-px bg-gray-200"></span>

            {/* List Your Business CTA */}
            <Link
              href="/list-your-business"
              className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all"
            >
              List Your Business
            </Link>

            {/* User Session Controls */}
            {user ? (
              user.role === "ADMIN" ? (
                /* Admin Profile Dropdown Container */
                <div className="relative flex items-center" ref={dropdownRef}>
                  <button
                    onClick={() => setIsAdminDropdownOpen(!isAdminDropdownOpen)}
                    className="flex items-center gap-2.5 hover:bg-slate-50 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer"
                    aria-expanded={isAdminDropdownOpen}
                    aria-haspopup="true"
                  >
                    <img
                      src={user.photoUrl ? (user.photoUrl.startsWith("http") ? user.photoUrl : "http://localhost:5000" + user.photoUrl) : "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"}
                      alt="Admin Avatar"
                      className="h-9 w-9 rounded-full object-cover border border-blue-100 shadow-sm"
                    />
                    <div className="text-left hidden sm:block">
                      <div className="text-xs font-extrabold text-gray-800 leading-tight">{user.name || "Admin User"}</div>
                      <div className="text-[9px] text-blue-600 font-extrabold tracking-wider uppercase mt-0.5">Administrator</div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isAdminDropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  {/* Dropdown Menu (Framer Motion) */}
                  <AnimatePresence>
                    {isAdminDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden backdrop-blur-md bg-white/95"
                      >
                        {/* Header Section */}
                        <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex items-center gap-3">
                          <img
                            src={user.photoUrl ? (user.photoUrl.startsWith("http") ? user.photoUrl : "http://localhost:5000" + user.photoUrl) : "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop"}
                            alt="Admin Avatar"
                            className="h-11 w-11 rounded-full object-cover border border-blue-100 shadow-sm"
                          />
                          <div className="text-left">
                            <div className="text-sm font-extrabold text-gray-800 leading-tight">{user.name || "Admin User"}</div>
                            <div className="text-[10px] text-gray-400 font-extrabold tracking-wider uppercase mt-1">Administrator</div>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="p-2 space-y-0.5">
                          <Link
                            href="/profile"
                            onClick={() => setIsAdminDropdownOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-slate-50 hover:text-blue-600 transition-all duration-150"
                          >
                            <User className="h-4 w-4" />
                            <span>My Profile</span>
                          </Link>

                          <Link
                            href="/admin/settings"
                            onClick={() => setIsAdminDropdownOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-slate-50 hover:text-blue-600 transition-all duration-150"
                          >
                            <Settings className="h-4 w-4" />
                            <span>Account Settings</span>
                          </Link>

                          <button
                            onClick={() => {
                              setIsAdminDropdownOpen(false);
                              handleLogout();
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 hover:text-red-700 transition-all duration-150 cursor-pointer text-left"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                /* Regular User Controls */
                <div className="relative flex items-center" ref={userDropdownRef}>
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-2.5 hover:bg-slate-50 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer"
                    aria-expanded={isUserDropdownOpen}
                    aria-haspopup="true"
                  >
                    <img
                      src={user.photoUrl ? (user.photoUrl.startsWith("http") ? user.photoUrl : "http://localhost:5000" + user.photoUrl) : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop"}
                      alt="User Avatar"
                      className="h-9 w-9 rounded-full object-cover border border-blue-100 shadow-sm"
                    />
                    <div className="text-left hidden sm:block">
                      <div className="text-xs font-extrabold text-gray-800 leading-tight">{user.name}</div>
                      <div className="text-[9px] text-gray-400 font-extrabold tracking-wider uppercase mt-0.5">Member</div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isUserDropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  {/* User Dropdown Menu (Framer Motion) */}
                  <AnimatePresence>
                    {isUserDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden backdrop-blur-md bg-white/95"
                      >
                        {/* Header Section */}
                        <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex items-center gap-3">
                          <img
                            src={user.photoUrl ? (user.photoUrl.startsWith("http") ? user.photoUrl : "http://localhost:5000" + user.photoUrl) : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop"}
                            alt="User Avatar"
                            className="h-11 w-11 rounded-full object-cover border border-blue-100 shadow-sm"
                          />
                          <div className="text-left max-w-[170px] truncate">
                            <div className="text-sm font-extrabold text-gray-800 leading-tight truncate">{user.name}</div>
                            <div className="text-[10px] text-gray-400 font-medium truncate mt-1">{user.email}</div>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="p-2 space-y-0.5">
                          <Link
                            href="/profile"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-slate-50 hover:text-blue-600 transition-all duration-150"
                          >
                            <User className="h-4 w-4" />
                            <span>Edit Profile</span>
                          </Link>

                          <button
                            onClick={() => {
                              setIsUserDropdownOpen(false);
                              handleLogout();
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 hover:text-red-700 transition-all duration-150 cursor-pointer text-left"
                          >
                            <LogOut className="h-4 w-4" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all shadow-sm shadow-blue-100"
                >
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none cursor-pointer"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (Framer Motion) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden shadow-inner"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block py-2 text-base font-medium ${
                      isActive ? "text-blue-600 font-semibold border-l-2 border-blue-600 pl-2" : "text-gray-600 pl-2"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              <Link
                href="/list-your-business"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2.5 rounded-xl text-base font-semibold hover:bg-blue-100 transition-colors w-full"
              >
                <PlusCircle className="h-5 w-5" />
                <span>List Your Business</span>
              </Link>

              <hr className="border-gray-100 my-3" />

              {user ? (
                <div className="space-y-3">
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 text-gray-700 py-2 pl-2 text-base font-medium hover:text-blue-600"
                    >
                      <LayoutDashboard className="h-5 w-5" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-gray-700 py-2 pl-2 text-base font-medium hover:text-blue-600"
                  >
                    <User className="h-5 w-5" />
                    <span>My Profile ({user.name})</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-red-500 py-2 pl-2 text-base font-medium hover:text-red-700 cursor-pointer w-full text-left"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex justify-center items-center py-2.5 border border-gray-200 rounded-xl text-base font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex justify-center items-center py-2.5 bg-blue-600 rounded-xl text-base font-semibold text-white hover:bg-blue-700 shadow-md shadow-blue-100"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
