"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  MapPin,
  Users,
  PlusCircle,
  Trophy,
  Building2,
  Phone,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

const NAV_LINKS = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/venues", label: "Turfs & Grounds", icon: MapPin },
  { href: "/matches", label: "Matches", icon: Trophy },
  { href: "/players", label: "Players & Squads", icon: Users },
  { href: "/partner", label: "Partner Portal", icon: Building2 },
  { href: "/contact", label: "Contact Us", icon: Phone },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, city, setCity, supportedCities, setUser, logout, notify } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchingDemo, setSwitchingDemo] = useState(false);

  async function quickDemoLogin(email: string) {
    setSwitchingDemo(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "turffing123" }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        notify(`Signed in as ${data.user.name} (${data.user.role === "VENUE_OWNER" ? "Venue Partner" : "Player"})`);
        router.refresh();
      }
    } finally {
      setSwitchingDemo(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-lime-300 shadow-sm transition-transform group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <line x1="12" y1="4" x2="12" y2="20" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">Turffing</span>
              <span className="ml-1.5 hidden rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase sm:inline-block">
                Play Local
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            <select
              aria-label="Select City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Cities</option>
              {supportedCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/host"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4 text-lime-300" />
            Host Match
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
                <LayoutDashboard className="h-3.5 w-3.5 text-slate-400" />
              </Link>
              <button
                onClick={() => logout().then(() => router.refresh())}
                title="Sign out"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                disabled={switchingDemo}
                onClick={() => quickDemoLogin("aarav@turffing.app")}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Demo Player
              </button>
              <Link
                href="/auth"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" /> Active City
            </span>
            <select
              aria-label="Select City Mobile"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setMobileOpen(false);
              }}
              className="bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none"
            >
              <option value="ALL">All Cities</option>
              {supportedCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4 text-emerald-700" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/host"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4 text-lime-300" />
              Host Match
            </Link>
            {user ? (
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-700" />
                  Dashboard ({user.name})
                </Link>
                <button
                  onClick={() => {
                    logout().then(() => router.refresh());
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-rose-600"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => {
                    quickDemoLogin("aarav@turffing.app");
                    setMobileOpen(false);
                  }}
                  className="flex-1 rounded-xl bg-emerald-50 py-2 text-xs font-semibold text-emerald-800"
                >
                  Demo Player
                </button>
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
