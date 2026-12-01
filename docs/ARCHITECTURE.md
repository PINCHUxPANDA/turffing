# Turffing — System Architecture & Design Specification

## 1. Platform Overview
**Turffing** is an end-to-end sports community and venue reservation platform uniting **commercial turfs** (hourly slot booking, dynamic peak floodlight pricing, partner inventory controls) and **free public grounds** (community pickup coordination, open schedules) under one cohesive web application.

## 2. Tech Stack & Architectural Decisions
- **Framework**: Next.js 16 (App Router, React 19, TypeScript strict mode) — unified SSR + RESTful Route Handlers.
- **Styling**: Tailwind CSS v4 with a custom athletic pitch design system (`turf-emerald`, `lime`, `slate` palette).
- **Database**: SQLite via Node.js 24 native `node:sqlite` (`DatabaseSync`) configured with `WAL` journal mode, `FOREIGN KEYS = ON`, and `BEGIN IMMEDIATE` pessimistic write transactions.
  - Zero native C++ build dependencies on Windows/Linux.
  - Designed cleanly behind a repository module (`src/lib/db.ts`) so migrating to PostgreSQL/Supabase later requires replacing only the SQLite driver adapter while keeping all domain logic (`src/lib/domain.ts`) and Zod contracts (`src/lib/validators.ts`) intact.
- **Authentication & Authorization**:
  - `node:crypto` `scrypt` per-user salted password hashing (`verifyPassword` uses `timingSafeEqual`).
  - `HMAC-SHA256` signed `httpOnly`, `SameSite=Lax` session cookies.
  - Role-based enforcement (`PLAYER`, `VENUE_OWNER`, `ADMIN`) on partner and booking mutations.
- **Validation**: Zod schema validation on every API endpoint.

## 3. Core Data Model (ERD)
- `users`: Player & Venue Owner profiles, reliability score, primary sport, preferred position, skill tier.
- `venues`: Commercial turfs (`TURF`) and municipal/public grounds (`PUBLIC_GROUND`), coordinates, peak hours, amenities, operating window.
- `venue_slot_blocks`: Partner maintenance or tournament blocks `(venue_id, date, hour)`.
- `bookings` & `booking_slot_locks`:
  - `booking_slot_locks` enforces `PRIMARY KEY (venue_id, date, hour)` inside a `BEGIN IMMEDIATE` transaction, guaranteeing **zero double-bookings** across 1–4 hour contiguous reservations.
  - Cancelling a booking deletes its `booking_slot_locks` rows atomically, immediately reopening those slots.
- `matches`, `match_participants`, `match_messages`:
  - Supports turf-linked matches (with automatic per-player fee split) and free public ground pickup games.
  - Automatic FIFO waitlist promotion when a confirmed player leaves.
  - Skill-weighted snake draft (`balanceTeams`) for fair Team A vs Team B parity.
- `squads`, `squad_members`, `match_invites`, `venue_reviews`: Community clubs, direct player invitations, and verified venue ratings.

## 4. API Surface
| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Health & DB readiness check |
| `/api/auth/register`, `/login`, `/logout`, `/me` | `POST`, `GET`, `PATCH` | Auth & player passport management |
| `/api/venues` | `GET`, `POST` | Search/filter venues; register new venue (`VENUE_OWNER`) |
| `/api/venues/[id]` | `GET` | Venue profile + reviews |
| `/api/venues/[id]/slots` | `GET`, `POST` | Daily slot matrix; owner block/unblock |
| `/api/venues/[id]/reviews` | `POST` | Submit rating & review |
| `/api/bookings`, `/api/bookings/[id]` | `GET`, `POST`, `PATCH` | Atomic booking creation & cancellation |
| `/api/matches`, `/api/matches/[id]` | `GET`, `POST`, `PATCH` | Host match, toggle gear checklist, cancel |
| `/api/matches/[id]/join` | `POST` | Join, Leave (auto-promotes waitlist), Check-in |
| `/api/matches/[id]/team` | `POST` | Skill-based auto-balance or manual team swap |
| `/api/matches/[id]/messages` | `GET`, `POST` | Match lobby chat |
| `/api/players`, `/api/squads`, `/api/invites` | `GET`, `POST`, `PATCH` | Teammate finder, squads & match invites |
