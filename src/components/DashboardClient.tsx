"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Check, Mail, QrCode, Save, Trophy, X } from "lucide-react";
import { formatCurrency, formatHourRange } from "@/lib/domain";
import { CITY_OPTIONS, SKILL_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { Booking, MatchInvite, MatchSummary, PublicUser, SkillLevel, SportType } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { MatchCard } from "./MatchCard";

export function DashboardClient({
  initialUser,
  initialBookings,
  myMatches,
  initialInvites,
}: {
  initialUser: PublicUser;
  initialBookings: Booking[];
  myMatches: MatchSummary[];
  initialInvites: MatchInvite[];
}) {
  const { setUser, notify } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [invites, setInvites] = useState<MatchInvite[]>(initialInvites);
  const [name, setName] = useState(initialUser.name);
  const [city, setCity] = useState(initialUser.city);
  const [neighborhood, setNeighborhood] = useState(initialUser.neighborhood);
  const [primarySport, setPrimarySport] = useState<SportType>(initialUser.primarySport);
  const [preferredPosition, setPreferredPosition] = useState(initialUser.preferredPosition);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(initialUser.skillLevel);
  const [bio, setBio] = useState(initialUser.bio);
  const [saving, setSaving] = useState(false);

  async function cancelBooking(id: string) {
    const res = await fetch(`/api/bookings/${id}`, { method: "PATCH" });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not cancel booking", "error");
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    notify("Booking cancelled & slot reopened");
  }

  async function respondInvite(inviteId: string, status: "ACCEPTED" | "DECLINED") {
    const res = await fetch("/api/invites", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteId, status }),
    });
    const data = await res.json();
    if (res.ok) {
      setInvites(data.invites);
      notify(status === "ACCEPTED" ? "Invite accepted — you've joined the match!" : "Invite declined", "info");
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, city, neighborhood, primarySport, preferredPosition, skillLevel, bio }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        notify("Player profile saved!");
      } else {
        notify(data.error || "Could not update profile", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  const pendingInvites = invites.filter((i) => i.status === "PENDING");

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Pending Match Invites */}
        {pendingInvites.length > 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-amber-950">
              <Mail className="h-4 w-4 text-amber-700" />
              Pending Match Invites ({pendingInvites.length})
            </h2>
            <div className="mt-3 space-y-3">
              {pendingInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {inv.senderName} invited you to {inv.matchTitle}
                    </div>
                    <p className="text-xs text-slate-600">
                      {inv.sport} · {inv.venueName} · {inv.matchDate}
                    </p>
                    {inv.message && <p className="mt-1 text-xs italic text-slate-500">"{inv.message}"</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => respondInvite(inv.id, "ACCEPTED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept & Join
                    </button>
                    <button
                      onClick={() => respondInvite(inv.id, "DECLINED")}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      <X className="h-3.5 w-3.5" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Booking Passes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Calendar className="h-5 w-5 text-emerald-700" />
              My Turf Booking Passes ({bookings.length})
            </h2>
            <Link href="/venues" className="text-xs font-bold text-emerald-700 hover:underline">
              Book Another Slot →
            </Link>
          </div>

          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No turf bookings yet. Explore venues to reserve your first pitch.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-lime-300">
                      <QrCode className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          {b.bookingCode}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                            b.status === "CONFIRMED"
                              ? "bg-emerald-700 text-white"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <Link
                        href={`/venues/${b.venueSlug}`}
                        className="mt-1 block text-sm font-extrabold text-slate-900 hover:text-emerald-700"
                      >
                        {b.venueName}
                      </Link>
                      <p className="text-xs text-slate-600">
                        {b.date} · {formatHourRange(b.startHour, b.durationHours)} · {b.sport}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-sm font-black text-slate-900">{formatCurrency(b.totalAmount)}</span>
                    {b.status === "CONFIRMED" && (
                      <>
                        <Link
                          href={`/host?venueId=${b.venueId}&bookingId=${b.id}&date=${b.date}&startHour=${b.startHour}&duration=${b.durationHours}`}
                          className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                        >
                          Host Match
                        </Link>
                        <button
                          onClick={() => cancelBooking(b.id)}
                          className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Matches */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Trophy className="h-5 w-5 text-emerald-700" />
              My Upcoming & Hosted Matches ({myMatches.length})
            </h2>
            <Link href="/host" className="text-xs font-bold text-emerald-700 hover:underline">
              + Host New Match
            </Link>
          </div>
          {myMatches.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">You haven't joined or hosted any matches yet.</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {myMatches.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Player Card & Profile Editor */}
      <div>
        <form onSubmit={saveProfile} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-black text-white"
              style={{ backgroundColor: initialUser.avatarColor }}
            >
              {name.slice(0, 1)}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Player Passport</h3>
              <p className="text-xs text-slate-500">
                Reliability {initialUser.reliabilityScore}% · {initialUser.matchesPlayed} matches
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm"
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
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600">Primary Sport</label>
              <select
                value={primarySport}
                onChange={(e) => setPrimarySport(e.target.value as SportType)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm"
              >
                {SPORT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm"
              >
                {SKILL_OPTIONS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Preferred Position / Role</label>
            <input
              value={preferredPosition}
              onChange={(e) => setPreferredPosition(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-lime-300" />
            {saving ? "Saving..." : "Save Player Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
