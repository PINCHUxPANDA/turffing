import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { getSelectedCity } from "@/lib/city";
import { listMatches, listPlayers, listSquads } from "@/lib/db";
import { PlayersClient } from "@/components/PlayersClient";

export const dynamic = "force-dynamic";

export default async function PlayersPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const selectedCity = await getSelectedCity();
  const players = listPlayers();
  const squads = listSquads(user?.id);
  const openMatches = listMatches({ onlyOpen: true, userId: user?.id });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Community Network</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Find Local Teammates & Join Squads
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Filter athletes by city, position, skill rating, and neighborhood — invite them straight into your match lobby.
        </p>
      </div>

      <PlayersClient
        initialPlayers={players}
        initialSquads={squads}
        openMatches={openMatches}
        initialCity={selectedCity}
        initialTab={sp.tab === "squads" ? "squads" : "players"}
      />
    </div>
  );
}
