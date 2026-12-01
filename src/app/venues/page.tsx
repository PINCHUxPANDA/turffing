import React from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getSelectedCity } from "@/lib/city";
import { listVenues } from "@/lib/db";
import { VenueCard } from "@/components/VenueCard";

export const dynamic = "force-dynamic";

export default async function VenuesPage() {
  const city = await getSelectedCity();
  const venues = listVenues({ city });
  const turfs = venues.filter((v) => v.kind === "TURF");
  const publicGrounds = venues.filter((v) => v.kind === "PUBLIC_GROUND");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Venue Directory · {city === "ALL" ? "All Cities" : city}
          </span>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
            Verified Turfs & Public Grounds {city === "ALL" ? "" : `in ${city}`}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Book floodlit commercial turfs by the hour or coordinate free community games at public parks.
          </p>
        </div>
        <Link
          href="/partner"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
        >
          <PlusCircle className="h-4 w-4 text-emerald-700" />
          List Your Venue
        </Link>
      </div>

      <section>
        <h2 className="text-xl font-extrabold text-slate-900">Commercial Turfs & Indoor Arenas ({turfs.length})</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {turfs.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-extrabold text-slate-900">Free Public Grounds & Municipal Courts ({publicGrounds.length})</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {publicGrounds.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>
      </section>
    </div>
  );
}
