"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, UserCheck } from "lucide-react";
import { CITY_OPTIONS, SKILL_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { SkillLevel, SportType } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";

const DEMO_ACCOUNTS = [
  {
    name: "Aarav Mehta",
    email: "aarav@turffing.app",
    tag: "Player & Host · Football",
    color: "#059669",
  },
  {
    name: "Riya Nair",
    email: "riya@turffing.app",
    tag: "Player · Badminton & Pickleball",
    color: "#0284c7",
  },
  {
    name: "Kabir Verma",
    email: "kabir@turffing.app",
    tag: "Venue Partner · Turf Owner",
    color: "#7c3aed",
  },
];

export default function AuthPage() {
  const router = useRouter();
  const { setUser, notify } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"PLAYER" | "VENUE_OWNER">("PLAYER");
  const [city, setCity] = useState("Bengaluru");
  const [neighborhood, setNeighborhood] = useState("Indiranagar");
  const [primarySport, setPrimarySport] = useState<SportType>("Football");
  const [preferredPosition, setPreferredPosition] = useState("All-Rounder");
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("INTERMEDIATE");
  const [submitting, setSubmitting] = useState(false);

  async function handleDemoLogin(demoEmail: string) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "turffing123" }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        notify(`Welcome, ${data.user.name}!`);
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : {
              name,
              email,
              password,
              role,
              city,
              neighborhood,
              primarySport,
              preferredPosition,
              skillLevel,
            };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Authentication failed", "error");
        return;
      }
      setUser(data.user);
      notify(mode === "login" ? `Signed in as ${data.user.name}` : "Account created! Welcome to Turffing.");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 md:grid-cols-12">
        {/* Form Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 md:col-span-7">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 w-fit">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                mode === "login" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                mode === "register" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-5 text-2xl font-black text-slate-900">
            {mode === "login" ? "Sign in to Turffing" : "Join the local sports community"}
          </h1>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-600">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as "PLAYER" | "VENUE_OWNER")}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold"
                    >
                      <option value="PLAYER">Player / Host</option>
                      <option value="VENUE_OWNER">Venue Partner</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">City</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold"
                    >
                      {CITY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Neighborhood</label>
                    <input
                      required
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Sport</label>
                    <select
                      value={primarySport}
                      onChange={(e) => setPrimarySport(e.target.value as SportType)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
                    >
                      {SPORT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Position</label>
                    <input
                      required
                      value={preferredPosition}
                      onChange={(e) => setPreferredPosition(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600">Skill</label>
                    <select
                      value={skillLevel}
                      onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
                    >
                      {SKILL_OPTIONS.map((sk) => (
                        <option key={sk} value={sk}>
                          {sk}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-xl bg-emerald-700 py-3 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Turffing Account"}
            </button>
          </form>
        </div>

        {/* Instant Demo Accounts */}
        <div className="rounded-3xl bg-slate-900 p-6 text-white md:col-span-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900 px-3 py-1 text-xs font-bold text-lime-300">
            <Sparkles className="h-3.5 w-3.5" />
            1-Click Demo Access
          </div>
          <h2 className="mt-4 text-xl font-black">Test Every Role Instantly</h2>
          <p className="mt-1 text-xs text-slate-300">
            Explore slot booking, match hosting, teammate invites, and the venue partner console without filling forms.
          </p>

          <div className="mt-5 space-y-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                disabled={submitting}
                onClick={() => handleDemoLogin(acc.email)}
                className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left transition hover:border-lime-400 hover:bg-white/15"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white"
                    style={{ backgroundColor: acc.color }}
                  >
                    {acc.name.slice(0, 1)}
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white">{acc.name}</div>
                    <div className="text-[11px] text-emerald-200">{acc.tag}</div>
                  </div>
                </div>
                <UserCheck className="h-4 w-4 text-lime-300" />
              </button>
            ))}
          </div>

          <p className="mt-5 text-[11px] text-slate-400">
            Demo password for manual login: <code className="text-lime-300">turffing123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
