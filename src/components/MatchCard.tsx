"use client";

import React from "react";
import Link from "next/link";
import { Calendar, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { formatCurrency, formatHourRange } from "@/lib/domain";
import type { MatchSummary } from "@/lib/types";

const SPORT_COLORS: Record<string, string> = {
  Football: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cricket: "bg-amber-100 text-amber-800 border-amber-200",
  Badminton: "bg-sky-100 text-sky-800 border-sky-200",
  Basketball: "bg-orange-100 text-orange-800 border-orange-200",
  Pickleball: "bg-lime-100 text-lime-800 border-lime-200",
  Tennis: "bg-teal-100 text-teal-800 border-teal-200",
  Volleyball: "bg-violet-100 text-violet-800 border-violet-200",
};

export function MatchCard({ match }: { match: MatchSummary }) {
  const spotsLeft = Math.max(0, match.maxPlayers - match.confirmedCount);
  const fillPercent = Math.min(100, Math.round((match.confirmedCount / match.maxPlayers) * 100));

  return (
    <Link
      href={`/matches/${match.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${
                SPORT_COLORS[match.sport] ?? "bg-slate-100 text-slate-800 border-slate-200"
              }`}
            >
              {match.sport} · {match.format}
            </span>
            <span
              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                match.venueKind === "PUBLIC_GROUND"
                  ? "bg-teal-50 text-teal-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {match.venueKind === "PUBLIC_GROUND" ? "Public Ground" : "Booked Turf"}
            </span>
          </div>

          <span
            className={`text-sm font-extrabold ${
              match.costPerPlayer === 0 ? "text-emerald-700" : "text-slate-900"
            }`}
          >
            {match.costPerPlayer === 0 ? "Free" : `${formatCurrency(match.costPerPlayer)}/player`}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-emerald-800">
          {match.title}
        </h3>

        <div className="mt-2 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="truncate">
              {match.venueName} · <span className="text-slate-500">{match.venueNeighborhood}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              {match.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-slate-400" />
              {formatHourRange(match.startHour, match.durationHours)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-slate-700">
            <Users className="h-3.5 w-3.5 text-emerald-600" />
            {match.confirmedCount}/{match.maxPlayers} players
            {match.waitlistCount > 0 ? ` (+${match.waitlistCount} waitlist)` : ""}
          </span>
          <span
            className={
              spotsLeft === 0
                ? "text-amber-600"
                : spotsLeft <= 3
                ? "text-emerald-700"
                : "text-slate-500"
            }
          >
            {spotsLeft === 0 ? "Waitlist Open" : `${spotsLeft} spots left`}
          </span>
        </div>

        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              spotsLeft === 0 ? "bg-amber-500" : "bg-emerald-600"
            }`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: match.hostAvatarColor }}
            >
              {match.hostName.slice(0, 1)}
            </span>
            <span className="text-xs text-slate-500">
              Host: <strong className="text-slate-700">{match.hostName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {match.userStatus && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                {match.userStatus === "CONFIRMED" ? "You're In" : "Waitlisted"}
              </span>
            )}
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {match.skillLevel}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
