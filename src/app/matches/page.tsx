import React from "react";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSelectedCity } from "@/lib/city";
import { listMatches } from "@/lib/db";
import { MatchCard } from "@/components/MatchCard";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const user = await getCurrentUser();
  const city = await getSelectedCity();
  const matches = listMatches({ city, userId: user?.id });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Pickup Lobbies · {city === "ALL" ? "All Cities" : city}
          </span>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
            Open Matches & Pickup Games {city === "ALL" ? "" : `in ${city}`}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Join an open lobby, auto-balance onto Team A or B, and coordinate gear with local players.
          </p>
        </div>
        <Link
          href="/host"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <PlusCircle className="h-4 w-4 text-lime-300" />
          Host a Match
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {matches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>
    </div>
  );
}
