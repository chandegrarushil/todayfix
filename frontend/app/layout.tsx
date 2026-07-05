import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { SITE_NAME, TAGLINE } from "../constants";

// Load premium Outfit font for the entire application
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: `${SITE_NAME} | Find Trusted Suppliers & Services Across India`,
  description: `${TAGLINE}. Register your business listing and connect with thousands of local customers.`,
  keywords: ["business directory", "local services", "suppliers india", "todayfix", "urban company clone"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        {/* Navigation Bar */}
        <Navbar />

        {/* Page Content viewport */}
        <main className="flex-grow flex flex-col">
          {children}
        </main>

        {/* Global Footer */}
        <Footer />
      </body>
    </html>
  );
}
