import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken } from "../src/lib/auth";
import {
  cancelBooking,
  createBooking,
  createContactSubmission,
  createMatch,
  getDb,
  getMatchDetail,
  joinOrLeaveOrCheckInMatch,
  listContactSubmissions,
  listMatches,
  listPlayers,
  listSquads,
  listVenues,
  resetDbCacheForTests,
} from "../src/lib/db";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "turffing-test-"));
const tmpDbPath = path.join(tmpDir, "test.db");

beforeAll(() => {
  process.env.TURFFING_DB_PATH = tmpDbPath;
  resetDbCacheForTests();
  getDb(); // triggers schema + seed
});

afterAll(() => {
  resetDbCacheForTests();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("Turffing database transactions & auth", () => {
  it("hashes passwords with scrypt and verifies HMAC session tokens", () => {
    const hash = hashPassword("pitch-secret-99");
    expect(verifyPassword("pitch-secret-99", hash)).toBe(true);
    expect(verifyPassword("wrong-pass", hash)).toBe(false);

    const token = signSessionToken("usr_aarav", "PLAYER");
    const payload = verifySessionToken(token);
    expect(payload?.sub).toBe("usr_aarav");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("prevents double-booking overlapping turf slots and releases locks on cancellation", () => {
    const turf = listVenues({ kind: "TURF" })[0];
    const date = "2026-12-20";

    const booking = createBooking({
      venueId: turf.id,
      userId: "usr_aarav",
      date,
      startHour: 16,
      durationHours: 2,
      sport: "Football",
      notes: "Integration test booking",
    });
    expect(booking.status).toBe("CONFIRMED");

    // Overlapping slot at hour 17 must fail atomically
    expect(() =>
      createBooking({
        venueId: turf.id,
        userId: "usr_dev",
        date,
        startHour: 17,
        durationHours: 1,
        sport: "Football",
        notes: "Conflicting booking",
      })
    ).toThrow(/already booked/i);

    // Cancel first booking -> slot reopens
    const cancelled = cancelBooking(booking.id, "usr_aarav", "PLAYER");
    expect(cancelled.status).toBe("CANCELLED");

    const rebooked = createBooking({
      venueId: turf.id,
      userId: "usr_dev",
      date,
      startHour: 17,
      durationHours: 1,
      sport: "Football",
      notes: "Rebooked after cancel",
    });
    expect(rebooked.status).toBe("CONFIRMED");
  });

  it("auto-promotes waitlisted players when a confirmed player leaves", () => {
    const park = listVenues({ kind: "PUBLIC_GROUND" })[0];
    const players = listPlayers();
    expect(players.length).toBeGreaterThanOrEqual(3);

    const match = createMatch({
      title: "Waitlist Promotion Test 1v1",
      sport: "Badminton",
      format: "Singles",
      venueId: park.id,
      hostId: "usr_aarav",
      date: "2026-12-21",
      startHour: 9,
      durationHours: 1,
      maxPlayers: 2,
      costPerPlayer: 0,
      skillLevel: "INTERMEDIATE",
      visibility: "PUBLIC",
      description: "Testing waitlist auto-promotion",
    });

    // Player 2 fills the last confirmed spot
    const j2 = joinOrLeaveOrCheckInMatch({ matchId: match.id, userId: "usr_riya", action: "JOIN" });
    expect(j2.participantStatus).toBe("CONFIRMED");
    expect(j2.match.status).toBe("FULL");

    // Player 3 goes to WAITLIST
    const j3 = joinOrLeaveOrCheckInMatch({ matchId: match.id, userId: "usr_dev", action: "JOIN" });
    expect(j3.participantStatus).toBe("WAITLIST");

    // Player 2 leaves -> Player 3 is automatically promoted to CONFIRMED!
    joinOrLeaveOrCheckInMatch({ matchId: match.id, userId: "usr_riya", action: "LEAVE" });

    const detail = getMatchDetail(match.id)!;
    const devRow = detail.participants.find((p) => p.userId === "usr_dev");
    expect(devRow?.status).toBe("CONFIRMED");
    expect(detail.match.confirmedCount).toBe(2);
    expect(detail.match.waitlistCount).toBe(0);
  });

  it("filters venues, matches, players, and squads cleanly by selected city", () => {
    for (const city of ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune"]) {
      const cityVenues = listVenues({ city });
      expect(cityVenues.length).toBeGreaterThanOrEqual(3);
      expect(cityVenues.every((v) => v.city === city)).toBe(true);

      const cityMatches = listMatches({ city });
      expect(cityMatches.length).toBeGreaterThanOrEqual(2);
      expect(cityMatches.every((m) => m.venueCity === city)).toBe(true);
    }

    const hydPlayers = listPlayers({ city: "Hyderabad" });
    expect(hydPlayers.length).toBeGreaterThanOrEqual(1);
    expect(hydPlayers.every((p) => p.city === "Hyderabad")).toBe(true);

    const puneSquads = listSquads(undefined, "Pune");
    expect(puneSquads.length).toBeGreaterThanOrEqual(1);
    expect(puneSquads.every((s) => s.city === "Pune")).toBe(true);
  });

  it("persists contact us submissions with a support ticket code", () => {
    const saved = createContactSubmission({
      name: "Chaitanya Rawat",
      email: "chaitanyarawat2006@gmail.com",
      phone: "7011296378",
      city: "Delhi NCR",
      topic: "Turf Partnership",
      message: "Looking to onboard a new 7v7 floodlight turf in Gurugram.",
    });

    expect(saved.ticketCode).toMatch(/^SUP-[A-F0-9]{6}$/);
    const all = listContactSubmissions();
    expect(all.some((item) => item.id === saved.id && item.phone === "7011296378")).toBe(true);
  });
});
