import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getSelectedCity } from "@/lib/city";
import { listMatches, listVenues } from "@/lib/db";
import { ExploreClient } from "@/components/ExploreClient";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const user = await getCurrentUser();
  const selectedCity = await getSelectedCity();
  const matches = listMatches({ userId: user?.id });
  const venues = listVenues();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Live Discovery</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Explore Local Games, Turfs & Public Grounds
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Switch cities or filter by sport, neighborhood, and surface type — and inspect every pitch on the interactive radar map.
        </p>
      </div>
      <ExploreClient initialMatches={matches} initialVenues={venues} initialCity={selectedCity} />
    </div>
  );
}
