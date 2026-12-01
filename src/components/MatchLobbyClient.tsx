"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Send,
  Shield,
  Shuffle,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import { formatCurrency, formatHourRange } from "@/lib/domain";
import type { ChecklistItem, MatchMessage, MatchParticipant, MatchSummary, Venue } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function MatchLobbyClient({
  initialMatch,
  venue,
  initialParticipants,
  initialMessages,
}: {
  initialMatch: MatchSummary;
  venue: Venue;
  initialParticipants: MatchParticipant[];
  initialMessages: MatchMessage[];
}) {
  const router = useRouter();
  const { user, notify } = useAuth();
  const [match, setMatch] = useState<MatchSummary>(initialMatch);
  const [participants, setParticipants] = useState<MatchParticipant[]>(initialParticipants);
  const [messages, setMessages] = useState<MatchMessage[]>(initialMessages);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(initialMatch.checklist);
  const [chatInput, setChatInput] = useState("");
  const [busy, setBusy] = useState(false);

  const isHost = user?.id === match.hostId;
  const myParticipation = participants.find((p) => p.userId === user?.id);
  const teamA = participants.filter((p) => p.status === "CONFIRMED" && p.team === "A");
  const teamB = participants.filter((p) => p.status === "CONFIRMED" && p.team === "B");
  const unassigned = participants.filter((p) => p.status === "CONFIRMED" && p.team === "UNASSIGNED");
  const waitlist = participants.filter((p) => p.status === "WAITLIST");

  async function refreshLobby() {
    const res = await fetch(`/api/matches/${match.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setMatch(data.match);
      setParticipants(data.participants);
      setMessages(data.messages);
      setChecklist(data.match.checklist);
    }
  }

  async function handleParticipation(action: "JOIN" | "LEAVE" | "CHECK_IN") {
    if (!user) {
      notify("Sign in first to join this match", "info");
      router.push("/auth");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/matches/${match.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Action failed", "error");
        return;
      }
      if (data.participantStatus === "CONFIRMED") notify("You're confirmed on the roster!");
      else if (data.participantStatus === "WAITLIST") notify("Match is full — added you to the waitlist", "info");
      else if (data.participantStatus === "LEFT") notify("You left the match. Waitlist updated.", "info");
      else if (data.participantStatus === "CHECKED_IN") notify("Checked in at venue!");
      await refreshLobby();
    } finally {
      setBusy(false);
    }
  }

  async function handleAutoBalance() {
    setBusy(true);
    try {
      const res = await fetch(`/api/matches/${match.id}/team`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "AUTO_BALANCE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not balance teams", "error");
        return;
      }
      notify("Teams auto-balanced by player skill rating!");
      await refreshLobby();
    } finally {
      setBusy(false);
    }
  }

  async function handleSwapTeam(participantId: string, nextTeam: "A" | "B") {
    const res = await fetch(`/api/matches/${match.id}/team`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "MANUAL", participantId, team: nextTeam }),
    });
    if (res.ok) {
      await refreshLobby();
    }
  }

  async function handleToggleChecklist(itemId: string) {
    if (!user) {
      notify("Sign in to claim gear items", "info");
      return;
    }
    const res = await fetch(`/api/matches/${match.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_CHECKLIST", itemId }),
    });
    if (res.ok) {
      const data = await res.json();
      setChecklist(data.checklist);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (!user) {
      notify("Sign in to post in match chat", "info");
      router.push("/auth");
      return;
    }
    const res = await fetch(`/api/matches/${match.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: chatInput }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessages((prev) => [...prev, data.message]);
      setChatInput("");
    } else {
      notify(data.error || "Could not send message", "error");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-lime-300 px-2.5 py-1 text-xs font-extrabold text-slate-950">
                {match.sport} · {match.format}
              </span>
              <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                {venue.kind === "PUBLIC_GROUND" ? "Free Public Ground" : "Verified Turf Slot"}
              </span>
              <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                {match.skillLevel}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{match.title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-emerald-100/90">{match.description}</p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-emerald-100">
              <Link href={`/venues/${venue.slug}`} className="flex items-center gap-1.5 hover:text-lime-300 underline decoration-emerald-500">
                <MapPin className="h-4 w-4 text-lime-300" />
                {venue.name} ({venue.neighborhood})
              </Link>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-lime-300" />
                {match.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-lime-300" />
                {formatHourRange(match.startHour, match.durationHours)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs lg:min-w-[260px]">
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-semibold text-emerald-100">Split Share</span>
              <span className="text-xl font-black text-lime-300">
                {match.costPerPlayer === 0 ? "Free" : `${formatCurrency(match.costPerPlayer)}/player`}
              </span>
            </div>
            <div className="flex w-full items-center justify-between text-xs text-emerald-100">
              <span>Roster</span>
              <span className="font-bold">
                {match.confirmedCount} / {match.maxPlayers} Confirmed
              </span>
            </div>

            <div className="flex w-full gap-2 pt-1">
              {!myParticipation ? (
                <button
                  disabled={busy || match.status === "CANCELLED"}
                  onClick={() => handleParticipation("JOIN")}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:opacity-50"
                >
                  <UserPlus className="h-4 w-4" />
                  {match.confirmedCount >= match.maxPlayers ? "Join Waitlist" : "Join Match"}
                </button>
              ) : (
                <>
                  {myParticipation.status === "CONFIRMED" && !myParticipation.checkedIn && (
                    <button
                      disabled={busy}
                      onClick={() => handleParticipation("CHECK_IN")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-lime-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                    >
                      <UserCheck className="h-4 w-4" />
                      Check In
                    </button>
                  )}
                  {!isHost && (
                    <button
                      disabled={busy}
                      onClick={() => handleParticipation("LEAVE")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/30"
                    >
                      <UserMinus className="h-4 w-4" />
                      Leave
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Pitch Formation + Roster + Chat */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Interactive Pitch / Squad Split */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Team Lineups & Pitch Formation</h2>
                <p className="text-xs text-slate-500">
                  Team A (Emerald) vs Team B (Midnight) · Fair parity across skill tiers
                </p>
              </div>
              {isHost && (
                <button
                  disabled={busy}
                  onClick={handleAutoBalance}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Shuffle className="h-3.5 w-3.5 text-lime-300" />
                  Auto-Balance by Skill
                </button>
              )}
            </div>

            {/* Pitch Visualizer */}
            <div className="pitch-stripes relative mt-4 overflow-hidden rounded-2xl border-2 border-emerald-900 p-4 text-white">
              <div className="pointer-events-none absolute inset-3 rounded-xl border border-white/30" />
              <div className="pointer-events-none absolute top-3 bottom-3 left-1/2 w-px bg-white/30" />
              <div className="pointer-events-none absolute top-1/2 left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" />

              <div className="relative z-10 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-black/20 p-3 backdrop-blur-[1px]">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-lime-300">
                    <span>Team A (Bibs)</span>
                    <span>{teamA.length} players</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {teamA.length === 0 ? (
                      <p className="text-xs text-emerald-100/70">Waiting for players...</p>
                    ) : (
                      teamA.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-lg bg-white/15 px-2.5 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                              style={{ backgroundColor: p.avatarColor }}
                            >
                              {p.name.slice(0, 1)}
                            </span>
                            <div>
                              <div className="font-bold text-white">{p.name}</div>
                              <div className="text-[10px] text-emerald-100">
                                {p.position} · {p.skillLevel}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {p.checkedIn && <CheckCircle2 className="h-3.5 w-3.5 text-lime-300" />}
                            {isHost && (
                              <button
                                onClick={() => handleSwapTeam(p.id, "B")}
                                className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold hover:bg-white/30"
                              >
                                → B
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-black/25 p-3 backdrop-blur-[1px]">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-300">
                    <span>Team B (Dark)</span>
                    <span>{teamB.length} players</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {teamB.length === 0 ? (
                      <p className="text-xs text-emerald-100/70">Waiting for players...</p>
                    ) : (
                      teamB.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-lg bg-white/15 px-2.5 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                              style={{ backgroundColor: p.avatarColor }}
                            >
                              {p.name.slice(0, 1)}
                            </span>
                            <div>
                              <div className="font-bold text-white">{p.name}</div>
                              <div className="text-[10px] text-emerald-100">
                                {p.position} · {p.skillLevel}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {p.checkedIn && <CheckCircle2 className="h-3.5 w-3.5 text-lime-300" />}
                            {isHost && (
                              <button
                                onClick={() => handleSwapTeam(p.id, "A")}
                                className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold hover:bg-white/30"
                              >
                                ← A
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {unassigned.length > 0 && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Unassigned confirmed players: {unassigned.map((u) => u.name).join(", ")}
              </div>
            )}

            {waitlist.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Users className="h-3.5 w-3.5" />
                  Waitlist Queue ({waitlist.length}) — auto-promoted in order if a spot opens
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {waitlist.map((w, idx) => (
                    <span
                      key={w.id}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 border border-amber-200"
                    >
                      #{idx + 1} {w.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Match Gear Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-slate-900">Match-Day Gear Checklist</h3>
            <p className="text-xs text-slate-500">Click an item to volunteer to bring it for the squad.</p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleToggleChecklist(item.id)}
                  className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                    item.claimedByName
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-slate-200 bg-slate-50 hover:border-emerald-300"
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900">{item.label}</span>
                  <span className="mt-2 text-[11px] font-semibold text-emerald-700">
                    {item.claimedByName ? `Claimed by ${item.claimedByName}` : "Unclaimed · Tap to bring"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Match Lobby Chat */}
        <div className="flex h-[540px] flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-700" />
              <h3 className="text-sm font-extrabold text-slate-900">Lobby Coordination Chat</h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
              <Shield className="h-3 w-3" /> {participants.length} in lobby
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) =>
              m.kind === "SYSTEM" ? (
                <div
                  key={m.id}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-center text-[11px] font-medium text-slate-600"
                >
                  {m.body}
                </div>
              ) : (
                <div key={m.id} className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: m.avatarColor }}
                  >
                    {m.userName.slice(0, 1)}
                  </span>
                  <div className="rounded-2xl rounded-tl-xs bg-slate-100 px-3 py-2">
                    <div className="text-[11px] font-bold text-slate-700">{m.userName}</div>
                    <p className="mt-0.5 text-sm text-slate-800">{m.body}</p>
                  </div>
                </div>
              )
            )}
          </div>

          <form onSubmit={handleSendMessage} className="flex items-center gap-2 border-t border-slate-100 p-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Coordinate jerseys, balls, or parking..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-800"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
