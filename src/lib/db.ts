import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  balanceTeams,
  calculateBookingPrice,
  formatHour,
  generateBookingCode,
  slugify,
} from "./domain";
import { CITY_CENTER_COORDS } from "./city";
import { seedDatabase, seedExpandedTurfsData, seedMultiCityExpansion } from "./seed";
import type {
  Booking,
  ChecklistItem,
  ContactSubmission,
  MatchInvite,
  MatchMessage,
  MatchParticipant,
  MatchSummary,
  PublicUser,
  SkillLevel,
  SlotStatusItem,
  SportType,
  Squad,
  UserRole,
  Venue,
  VenueKind,
  VenueReview,
} from "./types";

declare global {
  var __turffingDb: DatabaseSync | undefined;
  var __turffingDbPath: string | undefined;
}

function resolveDbPath(): string {
  if (process.env.TURFFING_DB_PATH) return process.env.TURFFING_DB_PATH;
  if (process.env.VERCEL || process.env.NETLIFY) {
    return path.join(os.tmpdir(), "turffing.db");
  }
  const dataDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    return path.join(dataDir, "turffing.db");
  } catch {
    return path.join(os.tmpdir(), "turffing.db");
  }
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'PLAYER',
      city TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      primary_sport TEXT NOT NULL DEFAULT 'Football',
      preferred_position TEXT NOT NULL DEFAULT 'All-Rounder',
      skill_level TEXT NOT NULL DEFAULT 'INTERMEDIATE',
      reliability_score INTEGER NOT NULL DEFAULT 98,
      matches_played INTEGER NOT NULL DEFAULT 0,
      avatar_color TEXT NOT NULL DEFAULT '#059669',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      kind TEXT NOT NULL,
      sport_types TEXT NOT NULL,
      city TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      address TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      surface TEXT NOT NULL,
      dimensions TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      hourly_rate INTEGER NOT NULL DEFAULT 0,
      peak_hourly_rate INTEGER NOT NULL DEFAULT 0,
      peak_hours TEXT NOT NULL DEFAULT '[18,19,20,21]',
      open_hour INTEGER NOT NULL DEFAULT 6,
      close_hour INTEGER NOT NULL DEFAULT 23,
      amenities TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      owner_id TEXT NOT NULL REFERENCES users(id),
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS venue_slot_blocks (
      id TEXT PRIMARY KEY,
      venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      hour INTEGER NOT NULL,
      reason TEXT NOT NULL DEFAULT 'Maintenance',
      created_at TEXT NOT NULL,
      UNIQUE(venue_id, date, hour)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT NOT NULL UNIQUE,
      venue_id TEXT NOT NULL REFERENCES venues(id),
      user_id TEXT NOT NULL REFERENCES users(id),
      date TEXT NOT NULL,
      start_hour INTEGER NOT NULL,
      duration_hours INTEGER NOT NULL,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'CONFIRMED',
      sport TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_slot_locks (
      venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      hour INTEGER NOT NULL,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      PRIMARY KEY (venue_id, date, hour)
    );

    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      sport TEXT NOT NULL,
      format TEXT NOT NULL,
      venue_id TEXT NOT NULL REFERENCES venues(id),
      booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
      host_id TEXT NOT NULL REFERENCES users(id),
      date TEXT NOT NULL,
      start_hour INTEGER NOT NULL,
      duration_hours INTEGER NOT NULL,
      max_players INTEGER NOT NULL,
      cost_per_player INTEGER NOT NULL DEFAULT 0,
      skill_level TEXT NOT NULL DEFAULT 'INTERMEDIATE',
      visibility TEXT NOT NULL DEFAULT 'PUBLIC',
      status TEXT NOT NULL DEFAULT 'OPEN',
      description TEXT NOT NULL DEFAULT '',
      checklist TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS match_participants (
      id TEXT PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'CONFIRMED',
      team TEXT NOT NULL DEFAULT 'UNASSIGNED',
      position TEXT NOT NULL DEFAULT 'FLEX',
      checked_in INTEGER NOT NULL DEFAULT 0,
      joined_at TEXT NOT NULL,
      UNIQUE(match_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS match_messages (
      id TEXT PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'CHAT',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS venue_reviews (
      id TEXT PRIMARY KEY,
      venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id),
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS squads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sport TEXT NOT NULL,
      city TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      description TEXT NOT NULL,
      captain_id TEXT NOT NULL REFERENCES users(id),
      badge_color TEXT NOT NULL DEFAULT '#059669',
      wins INTEGER NOT NULL DEFAULT 0,
      matches_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS squad_members (
      squad_id TEXT NOT NULL REFERENCES squads(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'MEMBER',
      joined_at TEXT NOT NULL,
      PRIMARY KEY (squad_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS match_invites (
      id TEXT PRIMARY KEY,
      match_id TEXT NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id),
      recipient_id TEXT NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'PENDING',
      message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(match_id, recipient_id)
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      ticket_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT 'Bengaluru',
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_venues_city ON venues(city);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id, date);
    CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(date, status);
    CREATE INDEX IF NOT EXISTS idx_participants_match ON match_participants(match_id, status);
  `);
}

export function getDb(options?: { skipSeed?: boolean }): DatabaseSync {
  const targetPath = resolveDbPath();
  if (globalThis.__turffingDb && globalThis.__turffingDbPath === targetPath) {
    return globalThis.__turffingDb;
  }

  const db = new DatabaseSync(targetPath);
  initSchema(db);

  if (!options?.skipSeed && process.env.TURFFING_SKIP_AUTO_SEED !== "1") {
    const countRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
    if (countRow.cnt === 0) {
      seedDatabase(db);
    } else {
      const mumbaiVenue = db.prepare("SELECT id FROM venues WHERE id = 'ven_mumbai_bandra'").get();
      if (!mumbaiVenue) {
        seedMultiCityExpansion(db);
      }
      const expandedVenue = db.prepare("SELECT id FROM venues WHERE id = 'ven_blr_koramangala_sky'").get();
      if (!expandedVenue) {
        seedExpandedTurfsData(db);
      }
    }
  }

  globalThis.__turffingDb = db;
  globalThis.__turffingDbPath = targetPath;
  return db;
}

export function resetDbCacheForTests(): void {
  if (globalThis.__turffingDb) {
    try {
      globalThis.__turffingDb.close();
    } catch {
      // ignore close errors
    }
  }
  globalThis.__turffingDb = undefined;
  globalThis.__turffingDbPath = undefined;
}

export function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback error
    }
    throw err;
  }
}

function mapUserRow(row: Record<string, unknown>): PublicUser {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as UserRole,
    city: String(row.city),
    neighborhood: String(row.neighborhood),
    bio: String(row.bio ?? ""),
    primarySport: String(row.primary_sport) as SportType,
    preferredPosition: String(row.preferred_position),
    skillLevel: String(row.skill_level) as SkillLevel,
    reliabilityScore: Number(row.reliability_score),
    matchesPlayed: Number(row.matches_played),
    avatarColor: String(row.avatar_color),
    createdAt: String(row.created_at),
  };
}

function mapVenueRow(row: Record<string, unknown>): Venue {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    kind: String(row.kind) as VenueKind,
    sportTypes: JSON.parse(String(row.sport_types)) as SportType[],
    city: String(row.city),
    neighborhood: String(row.neighborhood),
    address: String(row.address),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    surface: String(row.surface),
    dimensions: String(row.dimensions),
    capacity: Number(row.capacity),
    hourlyRate: Number(row.hourly_rate),
    peakHourlyRate: Number(row.peak_hourly_rate),
    peakHours: JSON.parse(String(row.peak_hours)) as number[],
    openHour: Number(row.open_hour),
    closeHour: Number(row.close_hour),
    amenities: JSON.parse(String(row.amenities)) as string[],
    description: String(row.description),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    ownerId: String(row.owner_id),
    verified: Boolean(row.verified),
    createdAt: String(row.created_at),
  };
}

// ============================================================================
// USERS & PLAYERS
// ============================================================================

export function getUserById(id: string): PublicUser | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? mapUserRow(row) : null;
}

export function getUserByEmailWithHash(email: string): { user: PublicUser; passwordHash: string } | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)")
    .get(email) as Record<string, unknown> | undefined;
  if (!row) return null;
  return { user: mapUserRow(row), passwordHash: String(row.password_hash) };
}

export function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  city: string;
  neighborhood: string;
  primarySport: SportType;
  preferredPosition: string;
  skillLevel: SkillLevel;
}): PublicUser {
  const db = getDb();
  const id = `usr_${crypto.randomUUID().slice(0, 10)}`;
  const colors = ["#059669", "#0284c7", "#7c3aed", "#d97706", "#e11d48", "#0d9488"];
  const avatarColor = colors[Math.floor(Math.random() * colors.length)];
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (
      id, name, email, password_hash, role, city, neighborhood, bio,
      primary_sport, preferred_position, skill_level, reliability_score, matches_played, avatar_color, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 100, 0, ?, ?)`
  ).run(
    id,
    input.name,
    input.email.toLowerCase(),
    input.passwordHash,
    input.role,
    input.city,
    input.neighborhood,
    `Local ${input.primarySport} enthusiast in ${input.neighborhood}.`,
    input.primarySport,
    input.preferredPosition,
    input.skillLevel,
    avatarColor,
    now
  );

  return getUserById(id)!;
}

export function updateUserProfile(
  userId: string,
  updates: Partial<{
    name: string;
    city: string;
    neighborhood: string;
    bio: string;
    primarySport: SportType;
    preferredPosition: string;
    skillLevel: SkillLevel;
  }>
): PublicUser | null {
  const db = getDb();
  const current = getUserById(userId);
  if (!current) return null;

  db.prepare(
    `UPDATE users SET
      name = ?, city = ?, neighborhood = ?, bio = ?,
      primary_sport = ?, preferred_position = ?, skill_level = ?
    WHERE id = ?`
  ).run(
    updates.name ?? current.name,
    updates.city ?? current.city,
    updates.neighborhood ?? current.neighborhood,
    updates.bio ?? current.bio,
    updates.primarySport ?? current.primarySport,
    updates.preferredPosition ?? current.preferredPosition,
    updates.skillLevel ?? current.skillLevel,
    userId
  );

  return getUserById(userId);
}

export function listPlayers(filters?: {
  sport?: string;
  skillLevel?: string;
  city?: string;
  neighborhood?: string;
  q?: string;
}): PublicUser[] {
  const db = getDb();
  const conditions: string[] = ["role IN ('PLAYER', 'VENUE_OWNER')"];
  const params: (string | number)[] = [];

  if (filters?.city && filters.city !== "ALL") {
    conditions.push("LOWER(city) = LOWER(?)");
    params.push(filters.city);
  }
  if (filters?.sport && filters.sport !== "ALL") {
    conditions.push("primary_sport = ?");
    params.push(filters.sport);
  }
  if (filters?.skillLevel && filters.skillLevel !== "ALL") {
    conditions.push("skill_level = ?");
    params.push(filters.skillLevel);
  }
  if (filters?.neighborhood && filters.neighborhood !== "ALL") {
    conditions.push("LOWER(neighborhood) LIKE LOWER(?)");
    params.push(`%${filters.neighborhood}%`);
  }
  if (filters?.q) {
    conditions.push("(LOWER(name) LIKE LOWER(?) OR LOWER(neighborhood) LIKE LOWER(?) OR LOWER(preferred_position) LIKE LOWER(?))");
    params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`);
  }

  const rows = db
    .prepare(`SELECT * FROM users WHERE ${conditions.join(" AND ")} ORDER BY matches_played DESC, reliability_score DESC`)
    .all(...params) as Record<string, unknown>[];
  return rows.map(mapUserRow);
}

// ============================================================================
// VENUES & SLOTS
// ============================================================================

export function listVenues(filters?: {
  sport?: string;
  kind?: string;
  city?: string;
  q?: string;
  maxRate?: number;
}): Venue[] {
  const db = getDb();
  const conditions: string[] = ["1=1"];
  const params: (string | number)[] = [];

  if (filters?.kind && filters.kind !== "ALL") {
    conditions.push("kind = ?");
    params.push(filters.kind);
  }
  if (filters?.city && filters.city !== "ALL") {
    conditions.push("LOWER(city) = LOWER(?)");
    params.push(filters.city);
  }
  if (filters?.q) {
    conditions.push("(LOWER(name) LIKE LOWER(?) OR LOWER(neighborhood) LIKE LOWER(?) OR LOWER(address) LIKE LOWER(?))");
    params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`);
  }
  if (typeof filters?.maxRate === "number" && !Number.isNaN(filters.maxRate)) {
    conditions.push("hourly_rate <= ?");
    params.push(filters.maxRate);
  }

  const rows = db
    .prepare(`SELECT * FROM venues WHERE ${conditions.join(" AND ")} ORDER BY rating DESC, review_count DESC`)
    .all(...params) as Record<string, unknown>[];

  const venues = rows.map(mapVenueRow);
  if (filters?.sport && filters.sport !== "ALL") {
    return venues.filter((v) => v.sportTypes.includes(filters.sport as SportType));
  }
  return venues;
}

export function listOwnerVenues(ownerId: string): Venue[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM venues WHERE owner_id = ? ORDER BY created_at DESC")
    .all(ownerId) as Record<string, unknown>[];
  return rows.map(mapVenueRow);
}

export function getVenueByIdOrSlug(idOrSlug: string): Venue | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM venues WHERE id = ? OR slug = ?")
    .get(idOrSlug, idOrSlug) as Record<string, unknown> | undefined;
  return row ? mapVenueRow(row) : null;
}

export function createVenue(
  ownerId: string,
  input: {
    name: string;
    kind: VenueKind;
    sportTypes: SportType[];
    city: string;
    neighborhood: string;
    address: string;
    surface: string;
    dimensions: string;
    capacity: number;
    hourlyRate: number;
    peakHourlyRate: number;
    peakHours: number[];
    openHour: number;
    closeHour: number;
    amenities: string[];
    description: string;
  }
): Venue {
  const db = getDb();
  const id = `ven_${crypto.randomUUID().slice(0, 10)}`;
  const baseSlug = slugify(input.name);
  const existingSlug = db.prepare("SELECT id FROM venues WHERE slug = ?").get(baseSlug);
  const slug = existingSlug ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
  const now = new Date().toISOString();

  // Deterministic pseudo-coordinates around selected city center for interactive map placement
  const center = CITY_CENTER_COORDS[input.city] ?? CITY_CENTER_COORDS.Bengaluru;
  const lat = center.lat + (Math.random() - 0.5) * 0.06;
  const lng = center.lng + (Math.random() - 0.5) * 0.06;

  db.prepare(
    `INSERT INTO venues (
      id, slug, name, kind, sport_types, city, neighborhood, address, latitude, longitude,
      surface, dimensions, capacity, hourly_rate, peak_hourly_rate, peak_hours,
      open_hour, close_hour, amenities, description, rating, review_count, owner_id, verified, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.9, 1, ?, 1, ?)`
  ).run(
    id,
    slug,
    input.name,
    input.kind,
    JSON.stringify(input.sportTypes),
    input.city,
    input.neighborhood,
    input.address,
    lat,
    lng,
    input.surface,
    input.dimensions,
    input.capacity,
    input.kind === "PUBLIC_GROUND" ? 0 : input.hourlyRate,
    input.kind === "PUBLIC_GROUND" ? 0 : input.peakHourlyRate,
    JSON.stringify(input.peakHours),
    input.openHour,
    input.closeHour,
    JSON.stringify(input.amenities),
    input.description,
    ownerId,
    now
  );

  return getVenueByIdOrSlug(id)!;
}

export function getVenueSlotsForDate(
  venueId: string,
  date: string,
  currentUserId?: string
): SlotStatusItem[] {
  const db = getDb();
  const venue = getVenueByIdOrSlug(venueId);
  if (!venue) return [];

  const lockedRows = db
    .prepare(
      `SELECT l.hour, b.user_id, b.booking_code
       FROM booking_slot_locks l
       JOIN bookings b ON b.id = l.booking_id
       WHERE l.venue_id = ? AND l.date = ? AND b.status = 'CONFIRMED'`
    )
    .all(venue.id, date) as { hour: number; user_id: string; booking_code: string }[];

  const blockRows = db
    .prepare("SELECT hour, reason FROM venue_slot_blocks WHERE venue_id = ? AND date = ?")
    .all(venue.id, date) as { hour: number; reason: string }[];

  const lockMap = new Map(lockedRows.map((r) => [r.hour, r]));
  const blockMap = new Map(blockRows.map((r) => [r.hour, r.reason]));

  const slots: SlotStatusItem[] = [];
  for (let h = venue.openHour; h < venue.closeHour; h++) {
    const isPeak = venue.kind === "TURF" && venue.peakHours.includes(h);
    const price = venue.kind === "PUBLIC_GROUND" ? 0 : isPeak ? venue.peakHourlyRate : venue.hourlyRate;
    const lock = lockMap.get(h);
    const blockReason = blockMap.get(h);

    let status: SlotStatusItem["status"] = isPeak ? "PEAK" : "AVAILABLE";
    if (blockReason) {
      status = "BLOCKED";
    } else if (lock) {
      status = currentUserId && lock.user_id === currentUserId ? "YOUR_BOOKING" : "BOOKED";
    }

    slots.push({
      hour: h,
      label: formatHour(h),
      status,
      price,
      isPeak,
      bookingCode: lock && currentUserId && lock.user_id === currentUserId ? lock.booking_code : undefined,
      blockReason,
    });
  }
  return slots;
}

export function toggleVenueSlotBlock(input: {
  venueId: string;
  date: string;
  hour: number;
  action: "BLOCK" | "UNBLOCK";
  reason: string;
}): void {
  const db = getDb();
  if (input.action === "UNBLOCK") {
    db.prepare("DELETE FROM venue_slot_blocks WHERE venue_id = ? AND date = ? AND hour = ?").run(
      input.venueId,
      input.date,
      input.hour
    );
    return;
  }

  const existingLock = db
    .prepare("SELECT booking_id FROM booking_slot_locks WHERE venue_id = ? AND date = ? AND hour = ?")
    .get(input.venueId, input.date, input.hour);
  if (existingLock) {
    throw new Error("Cannot block a slot that already has a confirmed booking.");
  }

  db.prepare(
    `INSERT OR REPLACE INTO venue_slot_blocks (id, venue_id, date, hour, reason, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    `blk_${crypto.randomUUID().slice(0, 8)}`,
    input.venueId,
    input.date,
    input.hour,
    input.reason,
    new Date().toISOString()
  );
}

export function listVenueReviews(venueId: string): VenueReview[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT r.*, u.name as user_name, u.avatar_color
       FROM venue_reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.venue_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(venueId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    venueId: String(r.venue_id),
    userId: String(r.user_id),
    userName: String(r.user_name),
    avatarColor: String(r.avatar_color),
    rating: Number(r.rating),
    comment: String(r.comment),
    createdAt: String(r.created_at),
  }));
}

export function addVenueReview(input: {
  venueId: string;
  userId: string;
  rating: number;
  comment: string;
}): VenueReview {
  const db = getDb();
  return withTransaction(db, () => {
    const id = `rev_${crypto.randomUUID().slice(0, 10)}`;
    const now = new Date().toISOString();
    db.prepare(
      "INSERT INTO venue_reviews (id, venue_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(id, input.venueId, input.userId, input.rating, input.comment, now);

    const stats = db
      .prepare("SELECT AVG(rating) as avg_rating, COUNT(*) as cnt FROM venue_reviews WHERE venue_id = ?")
      .get(input.venueId) as { avg_rating: number; cnt: number };

    db.prepare("UPDATE venues SET rating = ?, review_count = ? WHERE id = ?").run(
      Math.round(stats.avg_rating * 10) / 10,
      stats.cnt,
      input.venueId
    );

    const user = getUserById(input.userId)!;
    return {
      id,
      venueId: input.venueId,
      userId: input.userId,
      userName: user.name,
      avatarColor: user.avatarColor,
      rating: input.rating,
      comment: input.comment,
      createdAt: now,
    };
  });
}

// ============================================================================
// BOOKINGS (ATOMIC DOUBLE-BOOK PREVENTION)
// ============================================================================

export function createBooking(input: {
  venueId: string;
  userId: string;
  date: string;
  startHour: number;
  durationHours: number;
  sport: SportType;
  notes: string;
}): Booking {
  const db = getDb();
  const venue = getVenueByIdOrSlug(input.venueId);
  if (!venue) {
    throw new Error("Venue not found.");
  }

  const pricing = calculateBookingPrice(venue, input.startHour, input.durationHours);
  if (!pricing.valid) {
    throw new Error(pricing.reason ?? "Invalid booking window.");
  }

  return withTransaction(db, () => {
    // Check maintenance blocks
    for (let h = input.startHour; h < input.startHour + input.durationHours; h++) {
      const blocked = db
        .prepare("SELECT reason FROM venue_slot_blocks WHERE venue_id = ? AND date = ? AND hour = ?")
        .get(venue.id, input.date, h) as { reason: string } | undefined;
      if (blocked) {
        throw new Error(`Slot ${formatHour(h)} is blocked (${blocked.reason}).`);
      }

      const locked = db
        .prepare("SELECT booking_id FROM booking_slot_locks WHERE venue_id = ? AND date = ? AND hour = ?")
        .get(venue.id, input.date, h);
      if (locked) {
        throw new Error(`Slot ${formatHour(h)} is already booked. Please choose another window.`);
      }
    }

    const id = `bkg_${crypto.randomUUID().slice(0, 10)}`;
    const bookingCode = generateBookingCode();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO bookings (
        id, booking_code, venue_id, user_id, date, start_hour, duration_hours,
        total_amount, status, sport, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?)`
    ).run(
      id,
      bookingCode,
      venue.id,
      input.userId,
      input.date,
      input.startHour,
      input.durationHours,
      pricing.totalAmount,
      input.sport,
      input.notes,
      now
    );

    const insertLock = db.prepare(
      "INSERT INTO booking_slot_locks (venue_id, date, hour, booking_id) VALUES (?, ?, ?, ?)"
    );
    for (let h = input.startHour; h < input.startHour + input.durationHours; h++) {
      insertLock.run(venue.id, input.date, h, id);
    }

    return {
      id,
      bookingCode,
      venueId: venue.id,
      venueName: venue.name,
      venueSlug: venue.slug,
      venueKind: venue.kind,
      venueNeighborhood: venue.neighborhood,
      userId: input.userId,
      date: input.date,
      startHour: input.startHour,
      durationHours: input.durationHours,
      totalAmount: pricing.totalAmount,
      status: "CONFIRMED",
      sport: input.sport,
      notes: input.notes,
      createdAt: now,
    };
  });
}

export function listUserBookings(userId: string): Booking[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*, v.name as venue_name, v.slug as venue_slug, v.kind as venue_kind, v.neighborhood as venue_neighborhood
       FROM bookings b
       JOIN venues v ON v.id = b.venue_id
       WHERE b.user_id = ?
       ORDER BY b.date DESC, b.start_hour DESC`
    )
    .all(userId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    bookingCode: String(r.booking_code),
    venueId: String(r.venue_id),
    venueName: String(r.venue_name),
    venueSlug: String(r.venue_slug),
    venueKind: String(r.venue_kind) as VenueKind,
    venueNeighborhood: String(r.venue_neighborhood),
    userId: String(r.user_id),
    date: String(r.date),
    startHour: Number(r.start_hour),
    durationHours: Number(r.duration_hours),
    totalAmount: Number(r.total_amount),
    status: String(r.status) as "CONFIRMED" | "CANCELLED",
    sport: String(r.sport) as SportType,
    notes: String(r.notes),
    createdAt: String(r.created_at),
  }));
}

export function listOwnerBookings(ownerId: string): Booking[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*, v.name as venue_name, v.slug as venue_slug, v.kind as venue_kind,
              v.neighborhood as venue_neighborhood, u.name as user_name
       FROM bookings b
       JOIN venues v ON v.id = b.venue_id
       JOIN users u ON u.id = b.user_id
       WHERE v.owner_id = ?
       ORDER BY b.date DESC, b.start_hour DESC`
    )
    .all(ownerId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    bookingCode: String(r.booking_code),
    venueId: String(r.venue_id),
    venueName: String(r.venue_name),
    venueSlug: String(r.venue_slug),
    venueKind: String(r.venue_kind) as VenueKind,
    venueNeighborhood: String(r.venue_neighborhood),
    userId: String(r.user_id),
    userName: String(r.user_name),
    date: String(r.date),
    startHour: Number(r.start_hour),
    durationHours: Number(r.duration_hours),
    totalAmount: Number(r.total_amount),
    status: String(r.status) as "CONFIRMED" | "CANCELLED",
    sport: String(r.sport) as SportType,
    notes: String(r.notes),
    createdAt: String(r.created_at),
  }));
}

export function cancelBooking(bookingId: string, actorUserId: string, actorRole: UserRole): Booking {
  const db = getDb();
  return withTransaction(db, () => {
    const row = db
      .prepare(
        `SELECT b.*, v.owner_id, v.name as venue_name, v.slug as venue_slug, v.kind as venue_kind, v.neighborhood as venue_neighborhood
         FROM bookings b JOIN venues v ON v.id = b.venue_id WHERE b.id = ?`
      )
      .get(bookingId) as Record<string, unknown> | undefined;

    if (!row) throw new Error("Booking not found.");
    if (String(row.user_id) !== actorUserId && String(row.owner_id) !== actorUserId && actorRole !== "ADMIN") {
      throw new Error("Unauthorized to cancel this booking.");
    }
    if (String(row.status) === "CANCELLED") {
      throw new Error("Booking is already cancelled.");
    }

    db.prepare("UPDATE bookings SET status = 'CANCELLED' WHERE id = ?").run(bookingId);
    db.prepare("DELETE FROM booking_slot_locks WHERE booking_id = ?").run(bookingId);

    return {
      id: String(row.id),
      bookingCode: String(row.booking_code),
      venueId: String(row.venue_id),
      venueName: String(row.venue_name),
      venueSlug: String(row.venue_slug),
      venueKind: String(row.venue_kind) as VenueKind,
      venueNeighborhood: String(row.venue_neighborhood),
      userId: String(row.user_id),
      date: String(row.date),
      startHour: Number(row.start_hour),
      durationHours: Number(row.duration_hours),
      totalAmount: Number(row.total_amount),
      status: "CANCELLED",
      sport: String(row.sport) as SportType,
      notes: String(row.notes),
      createdAt: String(row.created_at),
    };
  });
}

// ============================================================================
// MATCHES, ROSTER, WAITLIST & CHAT
// ============================================================================

function mapMatchSummaryRow(row: Record<string, unknown>): MatchSummary {
  return {
    id: String(row.id),
    title: String(row.title),
    sport: String(row.sport) as SportType,
    format: String(row.format),
    venueId: String(row.venue_id),
    venueName: String(row.venue_name),
    venueSlug: String(row.venue_slug),
    venueKind: String(row.venue_kind) as VenueKind,
    venueNeighborhood: String(row.venue_neighborhood),
    venueCity: String(row.venue_city),
    bookingId: row.booking_id ? String(row.booking_id) : null,
    hostId: String(row.host_id),
    hostName: String(row.host_name),
    hostAvatarColor: String(row.host_avatar_color),
    date: String(row.date),
    startHour: Number(row.start_hour),
    durationHours: Number(row.duration_hours),
    maxPlayers: Number(row.max_players),
    confirmedCount: Number(row.confirmed_count ?? 0),
    waitlistCount: Number(row.waitlist_count ?? 0),
    costPerPlayer: Number(row.cost_per_player),
    skillLevel: String(row.skill_level) as SkillLevel,
    visibility: String(row.visibility) as "PUBLIC" | "INVITE_ONLY",
    status: String(row.status) as MatchSummary["status"],
    description: String(row.description),
    checklist: JSON.parse(String(row.checklist || "[]")) as ChecklistItem[],
    createdAt: String(row.created_at),
    userStatus: row.user_status ? (String(row.user_status) as "CONFIRMED" | "WAITLIST") : null,
  };
}

export function listMatches(filters?: {
  sport?: string;
  skillLevel?: string;
  venueKind?: string;
  city?: string;
  date?: string;
  q?: string;
  userId?: string;
  onlyOpen?: boolean;
}): MatchSummary[] {
  const db = getDb();
  const conditions: string[] = ["m.status != 'CANCELLED'"];
  const params: (string | number)[] = [];

  if (filters?.city && filters.city !== "ALL") {
    conditions.push("LOWER(v.city) = LOWER(?)");
    params.push(filters.city);
  }
  if (filters?.sport && filters.sport !== "ALL") {
    conditions.push("m.sport = ?");
    params.push(filters.sport);
  }
  if (filters?.skillLevel && filters.skillLevel !== "ALL") {
    conditions.push("m.skill_level = ?");
    params.push(filters.skillLevel);
  }
  if (filters?.venueKind && filters.venueKind !== "ALL") {
    conditions.push("v.kind = ?");
    params.push(filters.venueKind);
  }
  if (filters?.date) {
    conditions.push("m.date = ?");
    params.push(filters.date);
  }
  if (filters?.onlyOpen) {
    conditions.push("m.status = 'OPEN'");
  }
  if (filters?.q) {
    conditions.push("(LOWER(m.title) LIKE LOWER(?) OR LOWER(v.name) LIKE LOWER(?) OR LOWER(v.neighborhood) LIKE LOWER(?))");
    params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`);
  }

  const userJoin = filters?.userId
    ? `LEFT JOIN match_participants up ON up.match_id = m.id AND up.user_id = ?`
    : "";
  const userSelect = filters?.userId ? `, up.status as user_status` : `, NULL as user_status`;
  const allParams = filters?.userId ? [filters.userId, ...params] : params;

  const rows = db
    .prepare(
      `SELECT m.*, v.name as venue_name, v.slug as venue_slug, v.kind as venue_kind,
              v.neighborhood as venue_neighborhood, v.city as venue_city,
              u.name as host_name, u.avatar_color as host_avatar_color,
              (SELECT COUNT(*) FROM match_participants mp WHERE mp.match_id = m.id AND mp.status = 'CONFIRMED') as confirmed_count,
              (SELECT COUNT(*) FROM match_participants mp WHERE mp.match_id = m.id AND mp.status = 'WAITLIST') as waitlist_count
              ${userSelect}
       FROM matches m
       JOIN venues v ON v.id = m.venue_id
       JOIN users u ON u.id = m.host_id
       ${userJoin}
       WHERE ${conditions.join(" AND ")}
       ORDER BY m.date ASC, m.start_hour ASC`
    )
    .all(...allParams) as Record<string, unknown>[];

  return rows.map(mapMatchSummaryRow);
}

export function getMatchDetail(
  matchId: string,
  currentUserId?: string
): {
  match: MatchSummary;
  venue: Venue;
  participants: MatchParticipant[];
  messages: MatchMessage[];
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.*, v.name as venue_name, v.slug as venue_slug, v.kind as venue_kind,
              v.neighborhood as venue_neighborhood, v.city as venue_city,
              u.name as host_name, u.avatar_color as host_avatar_color,
              (SELECT COUNT(*) FROM match_participants mp WHERE mp.match_id = m.id AND mp.status = 'CONFIRMED') as confirmed_count,
              (SELECT COUNT(*) FROM match_participants mp WHERE mp.match_id = m.id AND mp.status = 'WAITLIST') as waitlist_count
              ${currentUserId ? ", up.status as user_status" : ", NULL as user_status"}
       FROM matches m
       JOIN venues v ON v.id = m.venue_id
       JOIN users u ON u.id = m.host_id
       ${currentUserId ? "LEFT JOIN match_participants up ON up.match_id = m.id AND up.user_id = ?" : ""}
       WHERE m.id = ?`
    )
    .get(...(currentUserId ? [currentUserId, matchId] : [matchId])) as Record<string, unknown> | undefined;

  if (!row) return null;

  const match = mapMatchSummaryRow(row);
  const venue = getVenueByIdOrSlug(match.venueId)!;

  const pRows = db
    .prepare(
      `SELECT mp.*, u.name, u.avatar_color, u.skill_level, u.preferred_position, u.reliability_score
       FROM match_participants mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.match_id = ?
       ORDER BY CASE mp.status WHEN 'CONFIRMED' THEN 0 ELSE 1 END, mp.joined_at ASC`
    )
    .all(matchId) as Record<string, unknown>[];

  const participants: MatchParticipant[] = pRows.map((p) => ({
    id: String(p.id),
    matchId: String(p.match_id),
    userId: String(p.user_id),
    name: String(p.name),
    avatarColor: String(p.avatar_color),
    skillLevel: String(p.skill_level) as SkillLevel,
    preferredPosition: String(p.preferred_position),
    reliabilityScore: Number(p.reliability_score),
    status: String(p.status) as "CONFIRMED" | "WAITLIST",
    team: String(p.team) as "A" | "B" | "UNASSIGNED",
    position: String(p.position),
    checkedIn: Boolean(p.checked_in),
    joinedAt: String(p.joined_at),
  }));

  const mRows = db
    .prepare(
      `SELECT msg.*, u.name as user_name, u.avatar_color
       FROM match_messages msg
       JOIN users u ON u.id = msg.user_id
       WHERE msg.match_id = ?
       ORDER BY msg.created_at ASC`
    )
    .all(matchId) as Record<string, unknown>[];

  const messages: MatchMessage[] = mRows.map((m) => ({
    id: String(m.id),
    matchId: String(m.match_id),
    userId: String(m.user_id),
    userName: String(m.user_name),
    avatarColor: String(m.avatar_color),
    body: String(m.body),
    kind: String(m.kind) as "CHAT" | "SYSTEM",
    createdAt: String(m.created_at),
  }));

  return { match, venue, participants, messages };
}

export function createMatch(input: {
  title: string;
  sport: SportType;
  format: string;
  venueId: string;
  bookingId?: string | null;
  hostId: string;
  date: string;
  startHour: number;
  durationHours: number;
  maxPlayers: number;
  costPerPlayer: number;
  skillLevel: SkillLevel;
  visibility: "PUBLIC" | "INVITE_ONLY";
  description: string;
  bookSlotNow?: boolean;
}): MatchSummary {
  const db = getDb();
  const venue = getVenueByIdOrSlug(input.venueId);
  if (!venue) throw new Error("Selected venue not found.");

  let resolvedBookingId = input.bookingId ?? null;
  if (input.bookSlotNow && venue.kind === "TURF" && !resolvedBookingId) {
    const booking = createBooking({
      venueId: venue.id,
      userId: input.hostId,
      date: input.date,
      startHour: input.startHour,
      durationHours: input.durationHours,
      sport: input.sport,
      notes: `Booked for match: ${input.title}`,
    });
    resolvedBookingId = booking.id;
  }

  return withTransaction(db, () => {
    const id = `mat_${crypto.randomUUID().slice(0, 10)}`;
    const now = new Date().toISOString();
    const host = getUserById(input.hostId)!;
    const defaultChecklist: ChecklistItem[] = [
      { id: "chk_ball", label: "Match Ball / Shuttle", claimedByName: host.name },
      { id: "chk_bibs", label: "Team Bibs / Pinnies", claimedByName: null },
      { id: "chk_kit", label: "First-Aid & Hydration", claimedByName: null },
    ];

    db.prepare(
      `INSERT INTO matches (
        id, title, sport, format, venue_id, booking_id, host_id, date, start_hour, duration_hours,
        max_players, cost_per_player, skill_level, visibility, status, description, checklist, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OPEN', ?, ?, ?)`
    ).run(
      id,
      input.title,
      input.sport,
      input.format,
      venue.id,
      resolvedBookingId,
      input.hostId,
      input.date,
      input.startHour,
      input.durationHours,
      input.maxPlayers,
      venue.kind === "PUBLIC_GROUND" ? 0 : input.costPerPlayer,
      input.skillLevel,
      input.visibility,
      input.description,
      JSON.stringify(defaultChecklist),
      now
    );

    // Host automatically joins as Confirmed on Team A
    db.prepare(
      `INSERT INTO match_participants (id, match_id, user_id, status, team, position, checked_in, joined_at)
       VALUES (?, ?, ?, 'CONFIRMED', 'A', ?, 1, ?)`
    ).run(`prt_${crypto.randomUUID().slice(0, 10)}`, id, input.hostId, host.preferredPosition, now);

    db.prepare(
      `INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at)
       VALUES (?, ?, ?, ?, 'SYSTEM', ?)`
    ).run(
      `msg_${crypto.randomUUID().slice(0, 10)}`,
      id,
      input.hostId,
      `${host.name} created this ${input.format} ${input.sport} match at ${venue.name}.`,
      now
    );

    return getMatchDetail(id, input.hostId)!.match;
  });
}

export function joinOrLeaveOrCheckInMatch(input: {
  matchId: string;
  userId: string;
  action: "JOIN" | "LEAVE" | "CHECK_IN";
  position?: string;
}): { match: MatchSummary; participantStatus: "CONFIRMED" | "WAITLIST" | "LEFT" | "CHECKED_IN" } {
  const db = getDb();
  const user = getUserById(input.userId);
  if (!user) throw new Error("User not found.");

  return withTransaction(db, () => {
    const matchRow = db.prepare("SELECT * FROM matches WHERE id = ?").get(input.matchId) as
      | Record<string, unknown>
      | undefined;
    if (!matchRow) throw new Error("Match not found.");
    if (String(matchRow.status) === "CANCELLED") throw new Error("This match was cancelled.");

    const existing = db
      .prepare("SELECT * FROM match_participants WHERE match_id = ? AND user_id = ?")
      .get(input.matchId, input.userId) as Record<string, unknown> | undefined;

    const now = new Date().toISOString();

    if (input.action === "CHECK_IN") {
      if (!existing || String(existing.status) !== "CONFIRMED") {
        throw new Error("Only confirmed players can check in.");
      }
      db.prepare("UPDATE match_participants SET checked_in = 1 WHERE id = ?").run(String(existing.id));
      return { match: getMatchDetail(input.matchId, input.userId)!.match, participantStatus: "CHECKED_IN" };
    }

    if (input.action === "JOIN") {
      if (existing) {
        throw new Error(`You are already on the ${String(existing.status).toLowerCase()} list.`);
      }
      const confirmedCountRow = db
        .prepare("SELECT COUNT(*) as cnt FROM match_participants WHERE match_id = ? AND status = 'CONFIRMED'")
        .get(input.matchId) as { cnt: number };

      const maxPlayers = Number(matchRow.max_players);
      const status: "CONFIRMED" | "WAITLIST" = confirmedCountRow.cnt < maxPlayers ? "CONFIRMED" : "WAITLIST";
      const team = status === "CONFIRMED" ? (confirmedCountRow.cnt % 2 === 0 ? "A" : "B") : "UNASSIGNED";

      db.prepare(
        `INSERT INTO match_participants (id, match_id, user_id, status, team, position, checked_in, joined_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
      ).run(
        `prt_${crypto.randomUUID().slice(0, 10)}`,
        input.matchId,
        input.userId,
        status,
        team,
        input.position ?? user.preferredPosition,
        now
      );

      const newConfirmed = status === "CONFIRMED" ? confirmedCountRow.cnt + 1 : confirmedCountRow.cnt;
      db.prepare("UPDATE matches SET status = ? WHERE id = ?").run(
        newConfirmed >= maxPlayers ? "FULL" : "OPEN",
        input.matchId
      );

      db.prepare(
        "INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at) VALUES (?, ?, ?, ?, 'SYSTEM', ?)"
      ).run(
        `msg_${crypto.randomUUID().slice(0, 10)}`,
        input.matchId,
        input.userId,
        status === "CONFIRMED" ? `${user.name} joined the match.` : `${user.name} joined the waitlist.`,
        now
      );

      return { match: getMatchDetail(input.matchId, input.userId)!.match, participantStatus: status };
    }

    // LEAVE action with automatic waitlist promotion
    if (!existing) throw new Error("You are not registered for this match.");
    if (String(matchRow.host_id) === input.userId) {
      throw new Error("Hosts cannot leave their own match; cancel the match instead.");
    }

    const wasConfirmed = String(existing.status) === "CONFIRMED";
    db.prepare("DELETE FROM match_participants WHERE id = ?").run(String(existing.id));

    let systemMsg = `${user.name} left the match.`;
    if (wasConfirmed) {
      const nextWaitlisted = db
        .prepare(
          `SELECT mp.*, u.name as wait_name FROM match_participants mp
           JOIN users u ON u.id = mp.user_id
           WHERE mp.match_id = ? AND mp.status = 'WAITLIST'
           ORDER BY mp.joined_at ASC LIMIT 1`
        )
        .get(input.matchId) as Record<string, unknown> | undefined;

      if (nextWaitlisted) {
        db.prepare("UPDATE match_participants SET status = 'CONFIRMED', team = ? WHERE id = ?").run(
          String(existing.team) === "UNASSIGNED" ? "A" : String(existing.team),
          String(nextWaitlisted.id)
        );
        systemMsg = `${user.name} left. ${String(nextWaitlisted.wait_name)} was auto-promoted from the waitlist!`;
      }
    }

    const countRow = db
      .prepare("SELECT COUNT(*) as cnt FROM match_participants WHERE match_id = ? AND status = 'CONFIRMED'")
      .get(input.matchId) as { cnt: number };
    db.prepare("UPDATE matches SET status = ? WHERE id = ?").run(
      countRow.cnt >= Number(matchRow.max_players) ? "FULL" : "OPEN",
      input.matchId
    );

    db.prepare(
      "INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at) VALUES (?, ?, ?, ?, 'SYSTEM', ?)"
    ).run(`msg_${crypto.randomUUID().slice(0, 10)}`, input.matchId, input.userId, systemMsg, now);

    return { match: getMatchDetail(input.matchId, input.userId)!.match, participantStatus: "LEFT" };
  });
}

export function assignMatchTeams(input: {
  matchId: string;
  actorUserId: string;
  mode: "AUTO_BALANCE" | "MANUAL";
  participantId?: string;
  team?: "A" | "B" | "UNASSIGNED";
  position?: string;
}): MatchParticipant[] {
  const db = getDb();
  return withTransaction(db, () => {
    const detail = getMatchDetail(input.matchId, input.actorUserId);
    if (!detail) throw new Error("Match not found.");
    if (detail.match.hostId !== input.actorUserId) {
      throw new Error("Only the match host can rebalance teams.");
    }

    if (input.mode === "AUTO_BALANCE") {
      const assignments = balanceTeams(detail.participants);
      const stmt = db.prepare("UPDATE match_participants SET team = ? WHERE id = ?");
      for (const [participantId, team] of assignments.entries()) {
        stmt.run(team, participantId);
      }
      db.prepare(
        "INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at) VALUES (?, ?, ?, ?, 'SYSTEM', ?)"
      ).run(
        `msg_${crypto.randomUUID().slice(0, 10)}`,
        input.matchId,
        input.actorUserId,
        "Host auto-balanced Team A & Team B by player skill rating.",
        new Date().toISOString()
      );
    } else if (input.participantId) {
      if (input.team) {
        db.prepare("UPDATE match_participants SET team = ? WHERE id = ? AND match_id = ?").run(
          input.team,
          input.participantId,
          input.matchId
        );
      }
      if (input.position) {
        db.prepare("UPDATE match_participants SET position = ? WHERE id = ? AND match_id = ?").run(
          input.position,
          input.participantId,
          input.matchId
        );
      }
    }

    return getMatchDetail(input.matchId, input.actorUserId)!.participants;
  });
}

export function addMatchMessage(input: { matchId: string; userId: string; body: string }): MatchMessage {
  const db = getDb();
  const user = getUserById(input.userId);
  if (!user) throw new Error("User not found.");

  const id = `msg_${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  db.prepare("INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at) VALUES (?, ?, ?, ?, 'CHAT', ?)").run(
    id,
    input.matchId,
    input.userId,
    input.body,
    now
  );

  return {
    id,
    matchId: input.matchId,
    userId: input.userId,
    userName: user.name,
    avatarColor: user.avatarColor,
    body: input.body,
    kind: "CHAT",
    createdAt: now,
  };
}

export function toggleChecklistClaim(matchId: string, itemId: string, userName: string): ChecklistItem[] {
  const db = getDb();
  return withTransaction(db, () => {
    const row = db.prepare("SELECT checklist FROM matches WHERE id = ?").get(matchId) as { checklist: string } | undefined;
    if (!row) throw new Error("Match not found.");
    const items = JSON.parse(row.checklist || "[]") as ChecklistItem[];
    const updated = items.map((item) => {
      if (item.id !== itemId) return item;
      return {
        ...item,
        claimedByName: item.claimedByName === userName ? null : userName,
      };
    });
    db.prepare("UPDATE matches SET checklist = ? WHERE id = ?").run(JSON.stringify(updated), matchId);
    return updated;
  });
}

export function cancelMatch(matchId: string, actorUserId: string): void {
  const db = getDb();
  const row = db.prepare("SELECT host_id FROM matches WHERE id = ?").get(matchId) as { host_id: string } | undefined;
  if (!row) throw new Error("Match not found.");
  if (row.host_id !== actorUserId) throw new Error("Only the host can cancel this match.");
  db.prepare("UPDATE matches SET status = 'CANCELLED' WHERE id = ?").run(matchId);
}

// ============================================================================
// SQUADS & INVITES
// ============================================================================

export function listSquads(currentUserId?: string, city?: string): Squad[] {
  const db = getDb();
  const hasCity = Boolean(city && city !== "ALL");
  const whereClause = hasCity ? "WHERE LOWER(s.city) = LOWER(?)" : "";
  const queryParams: string[] = [];
  if (currentUserId) queryParams.push(currentUserId);
  if (hasCity && city) queryParams.push(city);

  const rows = db
    .prepare(
      `SELECT s.*, u.name as captain_name,
              (SELECT COUNT(*) FROM squad_members sm WHERE sm.squad_id = s.id) as member_count
              ${
                currentUserId
                  ? ", EXISTS(SELECT 1 FROM squad_members sm2 WHERE sm2.squad_id = s.id AND sm2.user_id = ?) as is_member"
                  : ", 0 as is_member"
              }
       FROM squads s
       JOIN users u ON u.id = s.captain_id
       ${whereClause}
       ORDER BY member_count DESC, s.wins DESC`
    )
    .all(...queryParams) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    sport: String(r.sport) as SportType,
    city: String(r.city),
    neighborhood: String(r.neighborhood),
    description: String(r.description),
    captainId: String(r.captain_id),
    captainName: String(r.captain_name),
    badgeColor: String(r.badge_color),
    wins: Number(r.wins),
    matchesCount: Number(r.matches_count),
    memberCount: Number(r.member_count),
    isMember: Boolean(r.is_member),
    createdAt: String(r.created_at),
  }));
}

export function createSquad(
  captainId: string,
  input: {
    name: string;
    sport: SportType;
    city: string;
    neighborhood: string;
    description: string;
    badgeColor: string;
  }
): Squad {
  const db = getDb();
  return withTransaction(db, () => {
    const id = `sqd_${crypto.randomUUID().slice(0, 10)}`;
    const baseSlug = slugify(input.name);
    const exists = db.prepare("SELECT id FROM squads WHERE slug = ?").get(baseSlug);
    const slug = exists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO squads (id, name, slug, sport, city, neighborhood, description, captain_id, badge_color, wins, matches_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`
    ).run(id, input.name, slug, input.sport, input.city, input.neighborhood, input.description, captainId, input.badgeColor, now);

    db.prepare("INSERT INTO squad_members (squad_id, user_id, role, joined_at) VALUES (?, ?, 'CAPTAIN', ?)").run(
      id,
      captainId,
      now
    );

    const captain = getUserById(captainId)!;
    return {
      id,
      name: input.name,
      slug,
      sport: input.sport,
      city: input.city,
      neighborhood: input.neighborhood,
      description: input.description,
      captainId,
      captainName: captain.name,
      badgeColor: input.badgeColor,
      wins: 0,
      matchesCount: 0,
      memberCount: 1,
      isMember: true,
      createdAt: now,
    };
  });
}

export function toggleSquadMembership(squadId: string, userId: string): { joined: boolean } {
  const db = getDb();
  const squad = db.prepare("SELECT captain_id FROM squads WHERE id = ?").get(squadId) as { captain_id: string } | undefined;
  if (!squad) throw new Error("Squad not found.");

  const existing = db
    .prepare("SELECT role FROM squad_members WHERE squad_id = ? AND user_id = ?")
    .get(squadId, userId) as { role: string } | undefined;

  if (existing) {
    if (squad.captain_id === userId) {
      throw new Error("Squad captain cannot leave the squad.");
    }
    db.prepare("DELETE FROM squad_members WHERE squad_id = ? AND user_id = ?").run(squadId, userId);
    return { joined: false };
  }

  db.prepare("INSERT INTO squad_members (squad_id, user_id, role, joined_at) VALUES (?, ?, 'MEMBER', ?)").run(
    squadId,
    userId,
    new Date().toISOString()
  );
  return { joined: true };
}

export function listUserInvites(userId: string): MatchInvite[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT inv.*, m.title as match_title, m.date as match_date, m.start_hour as match_start_hour,
              m.sport, v.name as venue_name, s.name as sender_name
       FROM match_invites inv
       JOIN matches m ON m.id = inv.match_id
       JOIN venues v ON v.id = m.venue_id
       JOIN users s ON s.id = inv.sender_id
       WHERE inv.recipient_id = ?
       ORDER BY inv.created_at DESC`
    )
    .all(userId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    matchId: String(r.match_id),
    matchTitle: String(r.match_title),
    matchDate: String(r.match_date),
    matchStartHour: Number(r.match_start_hour),
    sport: String(r.sport) as SportType,
    venueName: String(r.venue_name),
    senderId: String(r.sender_id),
    senderName: String(r.sender_name),
    recipientId: String(r.recipient_id),
    status: String(r.status) as MatchInvite["status"],
    message: String(r.message),
    createdAt: String(r.created_at),
  }));
}

export function createMatchInvite(input: {
  matchId: string;
  senderId: string;
  recipientId: string;
  message: string;
}): void {
  const db = getDb();
  if (input.senderId === input.recipientId) {
    throw new Error("You cannot invite yourself.");
  }
  const id = `inv_${crypto.randomUUID().slice(0, 10)}`;
  db.prepare(
    `INSERT INTO match_invites (id, match_id, sender_id, recipient_id, status, message, created_at)
     VALUES (?, ?, ?, ?, 'PENDING', ?, ?)
     ON CONFLICT(match_id, recipient_id) DO UPDATE SET message = excluded.message, status = 'PENDING'`
  ).run(id, input.matchId, input.senderId, input.recipientId, input.message, new Date().toISOString());
}

export function respondToInvite(inviteId: string, userId: string, status: "ACCEPTED" | "DECLINED"): void {
  const db = getDb();
  const inv = db
    .prepare("SELECT * FROM match_invites WHERE id = ? AND recipient_id = ?")
    .get(inviteId, userId) as Record<string, unknown> | undefined;
  if (!inv) throw new Error("Invite not found.");

  db.prepare("UPDATE match_invites SET status = ? WHERE id = ?").run(status, inviteId);
  if (status === "ACCEPTED") {
    try {
      joinOrLeaveOrCheckInMatch({
        matchId: String(inv.match_id),
        userId,
        action: "JOIN",
      });
    } catch {
      // If already in match, ignore
    }
  }
}

// ============================================================================
// CONTACT US / SUPPORT SUBMISSIONS
// ============================================================================

export function createContactSubmission(input: {
  name: string;
  email: string;
  phone?: string;
  city: string;
  topic: string;
  message: string;
}): ContactSubmission {
  const db = getDb();
  const id = `cnt_${crypto.randomUUID().slice(0, 10)}`;
  const ticketCode = `SUP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO contact_messages (id, ticket_code, name, email, phone, city, topic, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, ticketCode, input.name, input.email, input.phone ?? "", input.city, input.topic, input.message, now);

  return {
    id,
    ticketCode,
    name: input.name,
    email: input.email,
    phone: input.phone ?? "",
    city: input.city,
    topic: input.topic,
    message: input.message,
    createdAt: now,
  };
}

export function listContactSubmissions(): ContactSubmission[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 50")
    .all() as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    ticketCode: String(r.ticket_code),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    city: String(r.city),
    topic: String(r.topic),
    message: String(r.message),
    createdAt: String(r.created_at),
  }));
}
