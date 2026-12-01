# Turffing

**Find local games. Book turfs & public grounds. Build your squad.**

Turffing is a full-stack web platform built with Next.js (App Router), TypeScript, Tailwind CSS, and transactional SQLite (`node:sqlite`) that connects sports enthusiasts with local commercial turfs, free municipal/public grounds, open pickup matches, and neighborhood teammates.

## Features
- **Explore & Radar Map (`/explore`)**: Filter open pickup games and venues by sport, neighborhood, and surface type (`Commercial Turf` vs `Public Ground`), paired with an interactive neighborhood pin map.
- **Real-Time Slot Booking (`/venues/[slug]`)**: Dynamic peak/off-peak hourly slot grid (6 AM–11 PM) with atomic multi-hour slot locking (`booking_slot_locks`), instant booking pass codes (`TRF-XXXXX`), and venue reviews.
- **Host a Match (`/host`)**: Book a turf slot atomically or pick a free public ground, auto-calculate per-player split costs, and publish a live match lobby.
- **Match Lobby (`/matches/[id]`)**: Pitch formation visualizer, one-click skill-weighted Team A vs Team B auto-balancer, FIFO waitlist with automatic promotion, gear checklist, check-in, and lobby chat.
- **Players & Squads (`/players`)**: Search teammates by position, skill level, and reliability score; send direct match invites; create or join local squads.
- **Venue Partner Portal (`/partner`)**: Manage turf slot maintenance blocks, inspect revenue & bookings ledger, and register new venues.
- **Player Dashboard (`/dashboard`)**: Booking QR passes, match schedule, pending invites, and editable Player Passport.

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. On first boot, Turffing automatically initializes `data/turffing.db` with realistic venues, open matches, players, squads, and reviews.

### Demo Accounts (1-Click Sign In via `/auth` or Navbar)
- **Player / Host**: `aarav@turffing.app` / `turffing123`
- **Player**: `riya@turffing.app` / `turffing123`
- **Venue Partner**: `kabir@turffing.app` / `turffing123`

## Verification Commands
```bash
npm run typecheck
npm test
npm run build
```
