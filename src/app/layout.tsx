import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { getSelectedCity } from "@/lib/city";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Turffing — Find Local Games, Book Turfs & Public Grounds",
  description:
    "Discover pickup matches, reserve verified sports turfs or free public grounds, split fees automatically, and connect with local teammates.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const selectedCity = await getSelectedCity();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider initialUser={user} initialCity={selectedCity}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
