import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, Compass, MapPin, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSelectedCity } from "@/lib/city";
import { listMatches, listPlayers, listVenues } from "@/lib/db";
import { MatchCard } from "@/components/MatchCard";
import { VenueCard } from "@/components/VenueCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const city = await getSelectedCity();
  const matches = listMatches({ onlyOpen: true, city, userId: user?.id }).slice(0, 3);
  const venues = listVenues({ city }).slice(0, 3);
  const players = listPlayers({ city });
  const cityLabel = city === "ALL" ? "All Cities" : city;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="turf-grid-bg absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-22">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/80 px-3.5 py-1.5 text-xs font-bold text-lime-300">
                <Sparkles className="h-3.5 w-3.5" />
                Commercial Turfs + Free Public Grounds in One Platform
              </div>
              <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Find your next game.
                <span className="block text-lime-400">Book the pitch. Bring the squad.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Turffing connects local athletes to verified floodlight turfs and free neighborhood grounds. Lock hourly slots atomically, split turf fees automatically, balance teams by skill, and coordinate in live match lobbies.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-lime-300"
                >
                  <Compass className="h-4 w-4" />
                  Explore Open Games
                </Link>
                <Link
                  href="/venues"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <MapPin className="h-4 w-4 text-lime-300" />
                  Book a Turf Slot
                </Link>
                <Link
                  href="/host"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-900/50 px-5 py-3 text-sm font-bold text-emerald-100 transition hover:bg-emerald-900"
                >
                  Host a Match
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-lg">
                <div>
                  <div className="text-2xl font-black text-white">{venues.length}+</div>
                  <div className="text-xs text-slate-400">Verified Turfs & Parks</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-lime-400">{matches.length}+</div>
                  <div className="text-xs text-slate-400">Live Pickup Lobbies</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-white">{players.length}+</div>
                  <div className="text-xs text-slate-400">Active Local Players</div>
                </div>
              </div>
            </div>

            {/* Hero Tactical Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-emerald-900/80 to-slate-900/90 p-6 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-lime-400 px-2.5 py-1 text-xs font-black text-slate-950">
                    TONIGHT · 7:00 PM
                  </span>
                  <span className="text-xs font-bold text-emerald-200">Arena 77 · Indiranagar</span>
                </div>
                <h2 className="mt-4 text-xl font-black text-white">Indiranagar Floodlight 6v6</h2>
                <p className="mt-1 text-xs text-emerald-100/80">
                  FIFA Pro AstroTurf · Skill-balanced Team A vs Team B · Auto cost split ₹185/player
                </p>

                <div className="pitch-stripes relative mt-5 rounded-2xl border border-emerald-400/30 p-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-black/30 p-2.5">
                      <div className="font-bold text-lime-300">TEAM A (BIBS)</div>
                      <div className="mt-1.5 space-y-1 text-white/90">
                        <div>• Aarav (MID)</div>
                        <div>• Kabir (GK)</div>
                        <div>• Sana (DEF)</div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-black/30 p-2.5">
                      <div className="font-bold text-amber-300">TEAM B (DARK)</div>
                      <div className="mt-1.5 space-y-1 text-white/90">
                        <div>• Dev (FWD)</div>
                        <div>• Vikram (DEF)</div>
                        <div className="text-lime-300 font-bold">+ Open Spot</div>
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  href="/matches/mat_indira_6v6"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300"
                >
                  Open Live Match Lobby
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Open Matches */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Join Today · {cityLabel}
            </span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Open Pickup Matches {city === "ALL" ? "Near You" : `in ${city}`}
            </h2>
          </div>
          <Link href="/matches" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:underline">
            View all matches <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* Featured Venues */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Turfs & Public Grounds
              </span>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Top Local Grounds & Floodlight Arenas
              </h2>
            </div>
            <Link href="/venues" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:underline">
              Explore all venues <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <VenueCard key={v.id} venue={v} />
            ))}
          </div>
        </div>
      </section>

      {/* Architecture / Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <CalendarCheck2 className="h-8 w-8 text-emerald-700" />
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">Atomic Slot Locks</h3>
            <p className="mt-2 text-sm text-slate-600">
              Transactional hourly slot reservations eliminate double-bookings across multi-hour turf sessions and partner maintenance blocks.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <Trophy className="h-8 w-8 text-emerald-700" />
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">Fair Teams & Auto-Waitlist</h3>
            <p className="mt-2 text-sm text-slate-600">
              One-click skill-weighted snake draft balances Team A & Team B, while waitlisted players are auto-promoted the instant a spot opens.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <Users className="h-8 w-8 text-emerald-700" />
            <h3 className="mt-4 text-lg font-extrabold text-slate-900">Teammates & Public Grounds</h3>
            <p className="mt-2 text-sm text-slate-600">
              Coordinate free municipal park runs alongside commercial turf bookings, form neighborhood squads, and invite reliable players directly.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl bg-emerald-900 px-6 py-8 text-white sm:flex-row sm:px-10">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-10 w-10 shrink-0 text-lime-300" />
            <div>
              <h3 className="text-lg font-extrabold">Own or manage a turf facility?</h3>
              <p className="text-sm text-emerald-100">
                List your pitches, manage peak lighting pricing, and block maintenance slots in the Partner Portal.
              </p>
            </div>
          </div>
          <Link
            href="/partner"
            className="shrink-0 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-lime-300"
          >
            Open Partner Portal
          </Link>
        </div>
      </section>
    </div>
  );
}
