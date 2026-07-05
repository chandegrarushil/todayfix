/**
 * Footer Component
 * Displays copyright, directory segments quick-links, and contact details.
 */

import React from "react";
import Link from "next/link";
import { Wrench, Mail, Phone, MapPin } from "lucide-react";
import { SITE_NAME, TAGLINE } from "../constants";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      {/* Top Footer Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-2xl font-black text-white tracking-tight">
              <Wrench className="h-6 w-6 text-blue-500" />
              <span>
                Today<span className="text-blue-500">Fix</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {TAGLINE}
            </p>
            <p className="text-xs text-slate-500">
              Your one-stop business directory and local service marketplace across India.
            </p>
          </div>

          {/* Quick Categories */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">Popular Services</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/business?categoryId=1" className="hover:text-white transition-colors">Plumbing Fixers</Link>
              </li>
              <li>
                <Link href="/business?categoryId=2" className="hover:text-white transition-colors">Electricians</Link>
              </li>
              <li>
                <Link href="/business?categoryId=3" className="hover:text-white transition-colors">Deep Cleaning</Link>
              </li>
              <li>
                <Link href="/business?categoryId=4" className="hover:text-white transition-colors">Appliance Repair</Link>
              </li>
            </ul>
          </div>

          {/* Quick Cities */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">Cities Covered</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/business?cityId=1" className="hover:text-white transition-colors">Mumbai, MH</Link>
              </li>
              <li>
                <Link href="/business?cityId=2" className="hover:text-white transition-colors">New Delhi, DL</Link>
              </li>
              <li>
                <Link href="/business?cityId=3" className="hover:text-white transition-colors">Bangalore, KA</Link>
              </li>
              <li>
                <Link href="/business" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">View All Cities</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">Contact Support</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-blue-500 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                <a href="mailto:info@todayfix.in" className="hover:text-white transition-colors">info@todayfix.in</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <span>Connaught Place, New Delhi, India</span>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom Footer Section */}
      <div className="bg-slate-950 py-6 border-t border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/about" className="hover:underline">About Us</Link>
            <span className="text-slate-800">|</span>
            <Link href="/contact" className="hover:underline">Contact Us</Link>
            <span className="text-slate-800">|</span>
            <Link href="/admin" className="hover:underline text-blue-500/80">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
