import { z } from "zod";

export const SPORT_OPTIONS = [
  "Football",
  "Cricket",
  "Badminton",
  "Basketball",
  "Pickleball",
  "Tennis",
  "Volleyball",
] as const;

export const SKILL_OPTIONS = ["CASUAL", "INTERMEDIATE", "COMPETITIVE", "PRO"] as const;

export const CITY_OPTIONS = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune"] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  role: z.enum(["PLAYER", "VENUE_OWNER"]).default("PLAYER"),
  city: z.string().trim().min(2).max(50).default("Bengaluru"),
  neighborhood: z.string().trim().min(2).max(60).default("Indiranagar"),
  primarySport: z.enum(SPORT_OPTIONS).default("Football"),
  preferredPosition: z.string().trim().min(2).max(40).default("All-Rounder"),
  skillLevel: z.enum(SKILL_OPTIONS).default("INTERMEDIATE"),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  city: z.string().trim().min(2).max(50).optional(),
  neighborhood: z.string().trim().min(2).max(60).optional(),
  bio: z.string().trim().max(280).optional(),
  primarySport: z.enum(SPORT_OPTIONS).optional(),
  preferredPosition: z.string().trim().min(2).max(40).optional(),
  skillLevel: z.enum(SKILL_OPTIONS).optional(),
});

export const createVenueSchema = z.object({
  name: z.string().trim().min(3).max(80),
  kind: z.enum(["TURF", "PUBLIC_GROUND"]),
  sportTypes: z.array(z.enum(SPORT_OPTIONS)).min(1, "Select at least one sport"),
  city: z.string().trim().min(2).max(50),
  neighborhood: z.string().trim().min(2).max(60),
  address: z.string().trim().min(5).max(160),
  surface: z.string().trim().min(2).max(60),
  dimensions: z.string().trim().min(2).max(40),
  capacity: z.coerce.number().int().min(4).max(100),
  hourlyRate: z.coerce.number().int().min(0).max(20000),
  peakHourlyRate: z.coerce.number().int().min(0).max(30000),
  peakHours: z.array(z.number().int().min(0).max(23)).default([18, 19, 20, 21]),
  openHour: z.coerce.number().int().min(4).max(12).default(6),
  closeHour: z.coerce.number().int().min(16).max(24).default(23),
  amenities: z.array(z.string().trim().min(1).max(40)).default([]),
  description: z.string().trim().min(10).max(500),
});

export const createBookingSchema = z.object({
  venueId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  startHour: z.coerce.number().int().min(0).max(23),
  durationHours: z.coerce.number().int().min(1).max(4).default(1),
  sport: z.enum(SPORT_OPTIONS),
  notes: z.string().trim().max(200).default(""),
});

export const blockSlotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hour: z.coerce.number().int().min(0).max(23),
  action: z.enum(["BLOCK", "UNBLOCK"]),
  reason: z.string().trim().max(80).default("Maintenance"),
});

export const createMatchSchema = z.object({
  title: z.string().trim().min(4).max(80),
  sport: z.enum(SPORT_OPTIONS),
  format: z.string().trim().min(2).max(30),
  venueId: z.string().min(1),
  bookingId: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startHour: z.coerce.number().int().min(0).max(23),
  durationHours: z.coerce.number().int().min(1).max(4).default(1),
  maxPlayers: z.coerce.number().int().min(2).max(30),
  costPerPlayer: z.coerce.number().int().min(0).max(5000).default(0),
  skillLevel: z.enum(SKILL_OPTIONS).default("INTERMEDIATE"),
  visibility: z.enum(["PUBLIC", "INVITE_ONLY"]).default("PUBLIC"),
  description: z.string().trim().max(400).default(""),
  bookSlotNow: z.boolean().optional().default(false),
});

export const joinMatchSchema = z.object({
  action: z.enum(["JOIN", "LEAVE", "CHECK_IN"]),
  position: z.string().trim().min(1).max(24).optional(),
});

export const teamAssignSchema = z.object({
  mode: z.enum(["AUTO_BALANCE", "MANUAL"]),
  participantId: z.string().optional(),
  team: z.enum(["A", "B", "UNASSIGNED"]).optional(),
  position: z.string().trim().max(24).optional(),
});

export const matchMessageSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(400),
});

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4).max(400),
});

export const createSquadSchema = z.object({
  name: z.string().trim().min(3).max(50),
  sport: z.enum(SPORT_OPTIONS),
  city: z.string().trim().min(2).max(50),
  neighborhood: z.string().trim().min(2).max(60),
  description: z.string().trim().min(6).max(300),
  badgeColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#059669"),
});

export const createInviteSchema = z.object({
  matchId: z.string().min(1),
  recipientId: z.string().min(1),
  message: z.string().trim().max(200).default("Join our upcoming match on Turffing!"),
});

export const respondInviteSchema = z.object({
  inviteId: z.string().min(1),
  status: z.enum(["ACCEPTED", "DECLINED"]),
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(50).default("Bengaluru"),
  topic: z
    .enum(["Turf Partnership", "Booking Support", "Match & Squad Help", "Feedback"])
    .default("Turf Partnership"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000),
});
