"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, MapPin, Plus, Search, Send, ShieldCheck, Users } from "lucide-react";
import { CITY_OPTIONS, SKILL_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { MatchSummary, PublicUser, SportType, Squad } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function PlayersClient({
  initialPlayers,
  initialSquads,
  openMatches,
  initialCity = "ALL",
  initialTab = "players",
}: {
  initialPlayers: PublicUser[];
  initialSquads: Squad[];
  openMatches: MatchSummary[];
  initialCity?: string;
  initialTab?: "players" | "squads";
}) {
  const router = useRouter();
  const { user, city: globalCity, setCity: setGlobalCity, notify } = useAuth();
  const activeCity = globalCity || initialCity;
  const [tab, setTab] = useState<"players" | "squads">(initialTab);
  const [sport, setSport] = useState("ALL");
  const [skill, setSkill] = useState("ALL");
  const [query, setQuery] = useState("");
  const [squads, setSquads] = useState<Squad[]>(initialSquads);

  // Invite Modal State
  const [inviteTarget, setInviteTarget] = useState<PublicUser | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState(openMatches[0]?.id ?? "");
  const [inviteMessage, setInviteMessage] = useState("Need one more player for our match — join in!");

  // Create Squad Modal State
  const [showCreateSquad, setShowCreateSquad] = useState(false);
  const [sqName, setSqName] = useState("");
  const [sqSport, setSqSport] = useState<SportType>("Football");
  const [sqCity, setSqCity] = useState<string>(activeCity !== "ALL" ? activeCity : "Bengaluru");
  const [sqNeighborhood, setSqNeighborhood] = useState("Indiranagar");
  const [sqDesc, setSqDesc] = useState("");

  const filteredPlayers = useMemo(() => {
    return initialPlayers.filter((p) => {
      if (activeCity !== "ALL" && p.city !== activeCity) return false;
      if (sport !== "ALL" && p.primarySport !== sport) return false;
      if (skill !== "ALL" && p.skillLevel !== skill) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${p.name} ${p.city} ${p.neighborhood} ${p.preferredPosition} ${p.primarySport}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialPlayers, activeCity, sport, skill, query]);

  const filteredSquads = useMemo(() => {
    if (activeCity === "ALL") return squads;
    return squads.filter((s) => s.city === activeCity);
  }, [squads, activeCity]);

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      notify("Sign in to invite teammates", "info");
      router.push("/auth");
      return;
    }
    if (!inviteTarget || !selectedMatchId) return;

    const res = await fetch("/api/invites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchId: selectedMatchId,
        recipientId: inviteTarget.id,
        message: inviteMessage,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not send invite", "error");
      return;
    }
    notify(`Match invite sent to ${inviteTarget.name}!`);
    setInviteTarget(null);
  }

  async function toggleSquad(squadId: string) {
    if (!user) {
      notify("Sign in to join a squad", "info");
      router.push("/auth");
      return;
    }
    const res = await fetch(`/api/squads/${squadId}/join`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not update squad membership", "error");
      return;
    }
    notify(data.joined ? "Joined squad!" : "Left squad", "info");
    const listRes = await fetch("/api/squads", { cache: "no-store" });
    if (listRes.ok) {
      const refreshed = await listRes.json();
      setSquads(refreshed.squads);
    }
  }

  async function handleCreateSquad(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      notify("Sign in to create a squad", "info");
      router.push("/auth");
      return;
    }
    const res = await fetch("/api/squads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: sqName,
        sport: sqSport,
        city: sqCity,
        neighborhood: sqNeighborhood,
        description: sqDesc,
        badgeColor: "#059669",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to create squad", "error");
      return;
    }
    setSquads((prev) => [data.squad, ...prev]);
    setShowCreateSquad(false);
    setSqName("");
    setSqDesc("");
    notify(`Squad "${data.squad.name}" created!`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setTab("players")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              tab === "players" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
            }`}
          >
            Teammates ({filteredPlayers.length})
          </button>
          <button
            onClick={() => setTab("squads")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              tab === "squads" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600"
            }`}
          >
            Local Squads ({filteredSquads.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeCity}
            onChange={(e) => setGlobalCity(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
          >
            <option value="ALL">All Cities</option>
            {CITY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {tab === "players" ? (
            <>
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search position or area..."
                  className="rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm"
                />
              </div>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
              >
                <option value="ALL">All Sports</option>
                {SPORT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
              >
                <option value="ALL">All Skill Tiers</option>
                {SKILL_OPTIONS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <button
              onClick={() => setShowCreateSquad(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4 text-lime-300" />
              Create Squad
            </button>
          )}
        </div>
      </div>

      {tab === "players" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlayers.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-black text-white"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.name.slice(0, 1)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900">{p.name}</h3>
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3 w-3 text-emerald-600" />
                        {p.neighborhood}, {p.city}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800">
                    {p.primarySport}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600">{p.bio}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">Role</div>
                    <div className="truncate text-xs font-extrabold text-slate-800">{p.preferredPosition}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">Matches</div>
                    <div className="text-xs font-extrabold text-slate-800">{p.matchesPlayed}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">Reliability</div>
                    <div className="text-xs font-extrabold text-emerald-700">{p.reliabilityScore}%</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  {p.skillLevel}
                </span>
                {user?.id !== p.id && openMatches.length > 0 && (
                  <button
                    onClick={() => setInviteTarget(p)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Send className="h-3 w-3 text-lime-300" />
                    Invite to Match
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSquads.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white font-black"
                      style={{ backgroundColor: s.badgeColor }}
                    >
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900">{s.name}</h3>
                      <p className="text-xs text-slate-500">
                        {s.sport} · {s.neighborhood}, {s.city}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
                    {s.memberCount} members
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{s.description}</p>
                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                  <span>
                    Captain: <strong className="text-slate-800">{s.captainName}</strong>
                  </span>
                  <span>
                    Record: <strong className="text-emerald-700">{s.wins}W</strong> / {s.matchesCount}P
                  </span>
                </div>
              </div>

              <button
                onClick={() => toggleSquad(s.id)}
                className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  s.isMember
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:text-rose-700"
                    : "bg-emerald-700 text-white hover:bg-emerald-800"
                }`}
              >
                {s.isMember ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Joined Squad
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5 text-lime-300" /> Join Squad
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Invite Modal */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={sendInvite} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-slate-900">Invite {inviteTarget.name}</h3>
            <p className="text-xs text-slate-500">Pick an upcoming match to send them a direct lobby invite.</p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600">Select Match</label>
                <select
                  value={selectedMatchId}
                  onChange={(e) => setSelectedMatchId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {openMatches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.date})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Personal Note</label>
                <textarea
                  rows={2}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Squad Modal */}
      {showCreateSquad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleCreateSquad} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">Create a Local Squad</h3>
            <div>
              <label className="block text-xs font-bold text-slate-600">Squad Name</label>
              <input
                required
                value={sqName}
                onChange={(e) => setSqName(e.target.value)}
                placeholder="e.g. Koramangala Kickers"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Sport</label>
                <select
                  value={sqSport}
                  onChange={(e) => setSqSport(e.target.value as SportType)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
                >
                  {SPORT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">City</label>
                <select
                  value={sqCity}
                  onChange={(e) => setSqCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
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
                  value={sqNeighborhood}
                  onChange={(e) => setSqNeighborhood(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600">Squad Description</label>
              <textarea
                required
                rows={3}
                value={sqDesc}
                onChange={(e) => setSqDesc(e.target.value)}
                placeholder="Play frequency, skill level, and home ground..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateSquad(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Create Squad
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
