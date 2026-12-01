"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Star, Zap } from "lucide-react";
import { formatCurrency, formatHour } from "@/lib/domain";
import type { Venue } from "@/lib/types";

export function VenueCard({ venue }: { venue: Venue }) {
  const isPublic = venue.kind === "PUBLIC_GROUND";

  return (
    <Link
      href={`/venues/${venue.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div>
        <div
          className={`relative h-32 p-4 text-white ${
            isPublic
              ? "bg-gradient-to-br from-teal-700 via-emerald-700 to-emerald-900"
              : "bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-900"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${
                isPublic ? "bg-lime-300 text-slate-950" : "bg-white/15 text-lime-200 backdrop-blur-xs"
              }`}
            >
              {isPublic ? "Public Ground · Free" : "Verified Turf"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/35 px-2 py-1 text-xs font-bold text-amber-300 backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              {venue.rating.toFixed(1)}
              <span className="text-slate-300 font-normal">({venue.reviewCount})</span>
            </span>
          </div>

          <div className="mt-5">
            <h3 className="truncate text-lg font-extrabold tracking-tight text-white group-hover:text-lime-200">
              {venue.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-100/90">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {venue.neighborhood}, {venue.city}
            </p>
          </div>
        </div>

        <div className="p-4">
          <div className="flex flex-wrap gap-1.5">
            {venue.sportTypes.map((s) => (
              <span
                key={s}
                className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800"
              >
                {s}
              </span>
            ))}
          </div>

          <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">{venue.description}</p>

          <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span className="font-medium text-slate-500">Surface</span>
              <span className="font-semibold text-slate-800 truncate max-w-[180px]">{venue.surface}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="font-medium text-slate-500">Hours</span>
              <span className="font-semibold text-slate-800">
                {formatHour(venue.openHour)} – {formatHour(venue.closeHour)}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {venue.amenities.slice(0, 3).map((a) => (
              <span key={a} className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 bg-slate-50/60">
        <div>
          <span className="text-xs text-slate-500">{isPublic ? "Community Access" : "Starts from"}</span>
          <div className="text-base font-extrabold text-slate-900">
            {isPublic ? "Free to Play" : `${formatCurrency(venue.hourlyRate)}/hr`}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition group-hover:bg-emerald-800">
          <Zap className="h-3.5 w-3.5 text-lime-300" />
          {isPublic ? "Host Pickup" : "Book Slot"}
        </span>
      </div>
    </Link>
  );
}
