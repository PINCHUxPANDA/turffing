import crypto from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { addDaysIsoDate, getTodayIsoDate } from "./domain";

function hashDemoPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function seedDatabase(db: DatabaseSync): void {
  const now = new Date().toISOString();
  const today = getTodayIsoDate();
  const tomorrow = addDaysIsoDate(today, 1);
  const dayAfter = addDaysIsoDate(today, 2);

  const demoPassHash = hashDemoPassword("turffing123");

  const users = [
    {
      id: "usr_aarav",
      name: "Aarav Mehta",
      email: "aarav@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      bio: "Box-to-box midfielder & weekend 5v5 organizer. Always down for evening floodlight games.",
      primary_sport: "Football",
      preferred_position: "MID",
      skill_level: "COMPETITIVE",
      reliability_score: 99,
      matches_played: 42,
      avatar_color: "#059669",
    },
    {
      id: "usr_riya",
      name: "Riya Nair",
      email: "riya@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Koramangala",
      bio: "Badminton doubles specialist & morning pickleball regular.",
      primary_sport: "Badminton",
      preferred_position: "Net Player",
      skill_level: "INTERMEDIATE",
      reliability_score: 97,
      matches_played: 31,
      avatar_color: "#0284c7",
    },
    {
      id: "usr_kabir",
      name: "Kabir Verma",
      email: "kabir@turffing.app",
      role: "VENUE_OWNER",
      city: "Bengaluru",
      neighborhood: "HSR Layout",
      bio: "Managing Arena 77 & HSR Rooftop Turf. Keeping pitches FIFA-ready.",
      primary_sport: "Football",
      preferred_position: "GK",
      skill_level: "COMPETITIVE",
      reliability_score: 100,
      matches_played: 58,
      avatar_color: "#7c3aed",
    },
    {
      id: "usr_vikram",
      name: "Vikram Singh",
      email: "vikram@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Whitefield",
      bio: "Opening batsman & pace bowler for weekend box cricket.",
      primary_sport: "Cricket",
      preferred_position: "All-Rounder",
      skill_level: "COMPETITIVE",
      reliability_score: 95,
      matches_played: 27,
      avatar_color: "#d97706",
    },
    {
      id: "usr_ananya",
      name: "Ananya Rao",
      email: "ananya@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Jayanagar",
      bio: "Point guard & public court pickup host at Kittur Rani Park.",
      primary_sport: "Basketball",
      preferred_position: "Point Guard",
      skill_level: "INTERMEDIATE",
      reliability_score: 96,
      matches_played: 19,
      avatar_color: "#e11d48",
    },
    {
      id: "usr_dev",
      name: "Dev Patel",
      email: "dev@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      bio: "Striker looking for competitive 7v7 leagues and weekday fitness kickabouts.",
      primary_sport: "Football",
      preferred_position: "FWD",
      skill_level: "PRO",
      reliability_score: 94,
      matches_played: 64,
      avatar_color: "#0d9488",
    },
    {
      id: "usr_sana",
      name: "Sana Sheikh",
      email: "sana@turffing.app",
      role: "PLAYER",
      city: "Bengaluru",
      neighborhood: "Koramangala",
      bio: "Casual football & pickleball player. Love welcoming mixed-skill community runs.",
      primary_sport: "Pickleball",
      preferred_position: "DEF",
      skill_level: "CASUAL",
      reliability_score: 98,
      matches_played: 14,
      avatar_color: "#2563eb",
    },
  ];

  const insertUser = db.prepare(
    `INSERT INTO users (
      id, name, email, password_hash, role, city, neighborhood, bio,
      primary_sport, preferred_position, skill_level, reliability_score, matches_played, avatar_color, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const u of users) {
    insertUser.run(
      u.id,
      u.name,
      u.email,
      demoPassHash,
      u.role,
      u.city,
      u.neighborhood,
      u.bio,
      u.primary_sport,
      u.preferred_position,
      u.skill_level,
      u.reliability_score,
      u.matches_played,
      u.avatar_color,
      now
    );
  }

  const venues = [
    {
      id: "ven_arena77",
      slug: "arena-77-indiranagar",
      name: "Arena 77 Rooftop Turf",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      address: "100 Feet Road, HAL 2nd Stage, Indiranagar",
      latitude: 12.9719,
      longitude: 77.6412,
      surface: "FIFA Quality Pro 50mm AstroTurf",
      dimensions: "42m × 24m (6v6 / 7v7)",
      capacity: 16,
      hourly_rate: 1600,
      peak_hourly_rate: 2200,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Drinking Water", "Locker Rooms", "Bibs & Balls", "Paid Parking", "Cafe"],
      description:
        "Skyline rooftop turf with shock-absorbing underpad, zero-glare LED floodlights, and high-net enclosure for fast-paced 5v5, 7v7 football and box cricket.",
      rating: 4.9,
      review_count: 2,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_koracourt",
      slug: "smashbox-koramangala",
      name: "SmashBox Indoor Arena",
      kind: "TURF",
      sport_types: ["Badminton", "Pickleball"],
      city: "Bengaluru",
      neighborhood: "Koramangala",
      address: "4th Block, 80 Feet Road, Koramangala",
      latitude: 12.9352,
      longitude: 77.6245,
      surface: "BWF Approved Cushioned Teak + Acrylic",
      dimensions: "6 Courts (International)",
      capacity: 24,
      hourly_rate: 600,
      peak_hourly_rate: 900,
      peak_hours: [7, 8, 18, 19, 20],
      open_hour: 6,
      close_hour: 22,
      amenities: ["Air Cooled", "Racket Rental", "Showers", "Pro Shop", "CCTV"],
      description:
        "Climate-controlled indoor court facility featuring anti-skid BWF synthetic mats over sprung teak wood, plus two dedicated pickleball courts.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_hsrpitch",
      slug: "hsr-strike-zone",
      name: "HSR Strike Zone & Box Pitch",
      kind: "TURF",
      sport_types: ["Cricket", "Football"],
      city: "Bengaluru",
      neighborhood: "HSR Layout",
      address: "27th Main Road, Sector 1, HSR Layout",
      latitude: 12.9121,
      longitude: 77.6446,
      surface: "High-Density Hybrid Turf + Bowling Mat",
      dimensions: "38m × 22m",
      capacity: 18,
      hourly_rate: 1400,
      peak_hourly_rate: 1900,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Digital Scoreboard", "Stumps & Bats", "First Aid", "Free Parking"],
      description:
        "Purpose-built box cricket & 5v5 football turf with true bounce wicket strip, dugouts, and automated highlight scoreboard.",
      rating: 4.7,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_cubbon",
      slug: "cubbon-meadows-ground",
      name: "Cubbon Meadows Public Ground",
      kind: "PUBLIC_GROUND",
      sport_types: ["Football", "Cricket", "Volleyball"],
      city: "Bengaluru",
      neighborhood: "MG Road / Central",
      address: "Kasturba Road Entrance, Cubbon Park",
      latitude: 12.9763,
      longitude: 77.5929,
      surface: "Natural Bermudagrass & Open Clay",
      dimensions: "Full Open Ground (80m × 55m)",
      capacity: 30,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 19,
      amenities: ["Free Public Access", "Morning Shade", "Jogging Track", "Water Fountain"],
      description:
        "Iconic community-maintained open grass ground ideal for morning 9v9/11v11 football pickup games, tennis-ball cricket, and community volleyball.",
      rating: 4.6,
      review_count: 1,
      owner_id: "usr_aarav",
    },
    {
      id: "ven_kittur",
      slug: "kittur-rani-hoops-court",
      name: "Kittur Rani Municipal Courts",
      kind: "PUBLIC_GROUND",
      sport_types: ["Basketball", "Pickleball", "Tennis"],
      city: "Bengaluru",
      neighborhood: "Jayanagar",
      address: "3rd Block East, Jayanagar",
      latitude: 12.9304,
      longitude: 77.5838,
      surface: "Painted Concrete Outdoor Court",
      dimensions: "2 Full FIBA Courts",
      capacity: 20,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 21,
      amenities: ["Free Public Access", "Evening Streetlights", "Benches", "Drinking Water"],
      description:
        "Lively neighborhood municipal courts where Jayanagar hoopers run daily 5v5 full-court pickup games and morning pickleball.",
      rating: 4.5,
      review_count: 1,
      owner_id: "usr_ananya",
    },
    {
      id: "ven_whitefield",
      slug: "eastside-pro-turf-whitefield",
      name: "Eastside Pro Turf Park",
      kind: "TURF",
      sport_types: ["Football", "Cricket", "Tennis"],
      city: "Bengaluru",
      neighborhood: "Whitefield",
      address: "ITPL Main Road, Brookefield, Whitefield",
      latitude: 12.9698,
      longitude: 77.7499,
      surface: "FIFA 2-Star 55mm Cork-Infill Turf",
      dimensions: "55m × 35m (9v9 / Dual 5v5)",
      capacity: 22,
      hourly_rate: 1800,
      peak_hourly_rate: 2500,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Showers", "Parking", "Dugouts", "Equipment Rental", "Cafe"],
      description:
        "Full-size tech-corridor turf complex with cork-infill cooling technology, divisible into dual 5v5 pitches or one expansive 9v9 arena.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
  ];

  const insertVenue = db.prepare(
    `INSERT INTO venues (
      id, slug, name, kind, sport_types, city, neighborhood, address, latitude, longitude,
      surface, dimensions, capacity, hourly_rate, peak_hourly_rate, peak_hours,
      open_hour, close_hour, amenities, description, rating, review_count, owner_id, verified, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const v of venues) {
    insertVenue.run(
      v.id,
      v.slug,
      v.name,
      v.kind,
      JSON.stringify(v.sport_types),
      v.city,
      v.neighborhood,
      v.address,
      v.latitude,
      v.longitude,
      v.surface,
      v.dimensions,
      v.capacity,
      v.hourly_rate,
      v.peak_hourly_rate,
      JSON.stringify(v.peak_hours),
      v.open_hour,
      v.close_hour,
      JSON.stringify(v.amenities),
      v.description,
      v.rating,
      v.review_count,
      v.owner_id,
      now
    );
  }

  // Seed bookings & slot locks
  const bookings = [
    {
      id: "bkg_seed_1",
      booking_code: "TRF-77A19",
      venue_id: "ven_arena77",
      user_id: "usr_aarav",
      date: today,
      start_hour: 19,
      duration_hours: 1,
      total_amount: 2200,
      sport: "Football",
      notes: "Evening 6v6 Indiranagar kickabout",
    },
    {
      id: "bkg_seed_2",
      booking_code: "TRF-88K21",
      venue_id: "ven_hsrpitch",
      user_id: "usr_vikram",
      date: tomorrow,
      start_hour: 20,
      duration_hours: 2,
      total_amount: 3800,
      sport: "Cricket",
      notes: "8v8 Under-lights Box Cricket Clash",
    },
    {
      id: "bkg_seed_3",
      booking_code: "TRF-44M05",
      venue_id: "ven_koracourt",
      user_id: "usr_riya",
      date: today,
      start_hour: 18,
      duration_hours: 1,
      total_amount: 900,
      sport: "Badminton",
      notes: "Court 2 Doubles Rotation",
    },
  ];

  const insertBooking = db.prepare(
    `INSERT INTO bookings (id, booking_code, venue_id, user_id, date, start_hour, duration_hours, total_amount, status, sport, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?)`
  );
  const insertLock = db.prepare(
    "INSERT INTO booking_slot_locks (venue_id, date, hour, booking_id) VALUES (?, ?, ?, ?)"
  );

  for (const b of bookings) {
    insertBooking.run(
      b.id,
      b.booking_code,
      b.venue_id,
      b.user_id,
      b.date,
      b.start_hour,
      b.duration_hours,
      b.total_amount,
      b.sport,
      b.notes,
      now
    );
    for (let h = b.start_hour; h < b.start_hour + b.duration_hours; h++) {
      insertLock.run(b.venue_id, b.date, h, b.id);
    }
  }

  // Maintenance block example
  db.prepare(
    "INSERT INTO venue_slot_blocks (id, venue_id, date, hour, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run("blk_seed_1", "ven_arena77", today, 14, "Turf Brushing & Infill", now);

  // Seed matches
  const matches = [
    {
      id: "mat_indira_6v6",
      title: "Indiranagar Floodlight 6v6",
      sport: "Football",
      format: "6v6",
      venue_id: "ven_arena77",
      booking_id: "bkg_seed_1",
      host_id: "usr_aarav",
      date: today,
      start_hour: 19,
      duration_hours: 1,
      max_players: 12,
      cost_per_player: 185,
      skill_level: "COMPETITIVE",
      visibility: "PUBLIC",
      status: "OPEN",
      description:
        "High-tempo 6v6 on Arena 77 rooftop turf. Rotating keepers every 10 mins unless dedicated GK joins. Bibs & match ball ready!",
      checklist: [
        { id: "chk_ball", label: "Match Ball (Size 5)", claimedByName: "Aarav Mehta" },
        { id: "chk_bibs", label: "Neon & Black Bibs", claimedByName: "Dev Patel" },
        { id: "chk_water", label: "Electrolyte Cooler", claimedByName: null },
      ],
    },
    {
      id: "mat_cubbon_morning",
      title: "Cubbon Sunrise Pickup 7v7",
      sport: "Football",
      format: "7v7",
      venue_id: "ven_cubbon",
      booking_id: null,
      host_id: "usr_dev",
      date: tomorrow,
      start_hour: 7,
      duration_hours: 2,
      max_players: 14,
      cost_per_player: 0,
      skill_level: "INTERMEDIATE",
      visibility: "PUBLIC",
      status: "OPEN",
      description:
        "Free community pickup game on the north meadow grass pitch. Bring a dark and a white jersey. Friendly competitive pace!",
      checklist: [
        { id: "chk_cones", label: "Goal Cones & Ball", claimedByName: "Dev Patel" },
        { id: "chk_kit", label: "First-Aid Kit", claimedByName: null },
      ],
    },
    {
      id: "mat_hsr_cricket",
      title: "HSR Under-Lights Box Cricket",
      sport: "Cricket",
      format: "8v8 Box Cricket",
      venue_id: "ven_hsrpitch",
      booking_id: "bkg_seed_2",
      host_id: "usr_vikram",
      date: tomorrow,
      start_hour: 20,
      duration_hours: 2,
      max_players: 16,
      cost_per_player: 240,
      skill_level: "COMPETITIVE",
      visibility: "PUBLIC",
      status: "OPEN",
      description:
        "Two-hour double header (10 overs per innings). Heavy tennis balls and willow bats provided at the venue.",
      checklist: [
        { id: "chk_balls", label: "6x Vicky Hard Tennis Balls", claimedByName: "Vikram Singh" },
        { id: "chk_score", label: "Scorekeeper App", claimedByName: null },
      ],
    },
    {
      id: "mat_kora_badminton",
      title: "Koramangala Doubles Mixer",
      sport: "Badminton",
      format: "Doubles Rotation",
      venue_id: "ven_koracourt",
      booking_id: "bkg_seed_3",
      host_id: "usr_riya",
      date: today,
      start_hour: 18,
      duration_hours: 1,
      max_players: 4,
      cost_per_player: 225,
      skill_level: "INTERMEDIATE",
      visibility: "PUBLIC",
      status: "OPEN",
      description:
        "Looking for 2 more intermediate doubles players for fast 21-point games on Court 2. Feather shuttles shared.",
      checklist: [
        { id: "chk_shuttles", label: "Yonex AS-2 Shuttles", claimedByName: "Riya Nair" },
      ],
    },
    {
      id: "mat_jayanagar_hoops",
      title: "Jayanagar Full-Court 5v5 Run",
      sport: "Basketball",
      format: "5v5 Full Court",
      venue_id: "ven_kittur",
      booking_id: null,
      host_id: "usr_ananya",
      date: dayAfter,
      start_hour: 17,
      duration_hours: 2,
      max_players: 10,
      cost_per_player: 0,
      skill_level: "INTERMEDIATE",
      visibility: "PUBLIC",
      status: "OPEN",
      description:
        "Free public court 5v5 run! Winners stay on up to 2 games. Bring your own water bottle and outdoor grip shoes.",
      checklist: [
        { id: "chk_bball", label: "Spalding Outdoor Ball", claimedByName: "Ananya Rao" },
      ],
    },
  ];

  const insertMatch = db.prepare(
    `INSERT INTO matches (
      id, title, sport, format, venue_id, booking_id, host_id, date, start_hour, duration_hours,
      max_players, cost_per_player, skill_level, visibility, status, description, checklist, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const m of matches) {
    insertMatch.run(
      m.id,
      m.title,
      m.sport,
      m.format,
      m.venue_id,
      m.booking_id,
      m.host_id,
      m.date,
      m.start_hour,
      m.duration_hours,
      m.max_players,
      m.cost_per_player,
      m.skill_level,
      m.visibility,
      m.status,
      m.description,
      JSON.stringify(m.checklist),
      now
    );
  }

  // Seed participants
  const participants = [
    { id: "prt_1", match_id: "mat_indira_6v6", user_id: "usr_aarav", status: "CONFIRMED", team: "A", position: "MID", checked_in: 1 },
    { id: "prt_2", match_id: "mat_indira_6v6", user_id: "usr_dev", status: "CONFIRMED", team: "B", position: "FWD", checked_in: 1 },
    { id: "prt_3", match_id: "mat_indira_6v6", user_id: "usr_kabir", status: "CONFIRMED", team: "A", position: "GK", checked_in: 0 },
    { id: "prt_4", match_id: "mat_indira_6v6", user_id: "usr_vikram", status: "CONFIRMED", team: "B", position: "DEF", checked_in: 0 },
    { id: "prt_5", match_id: "mat_indira_6v6", user_id: "usr_sana", status: "CONFIRMED", team: "A", position: "DEF", checked_in: 0 },
    { id: "prt_6", match_id: "mat_cubbon_morning", user_id: "usr_dev", status: "CONFIRMED", team: "A", position: "FWD", checked_in: 1 },
    { id: "prt_7", match_id: "mat_cubbon_morning", user_id: "usr_aarav", status: "CONFIRMED", team: "B", position: "MID", checked_in: 0 },
    { id: "prt_8", match_id: "mat_cubbon_morning", user_id: "usr_sana", status: "CONFIRMED", team: "A", position: "DEF", checked_in: 0 },
    { id: "prt_9", match_id: "mat_hsr_cricket", user_id: "usr_vikram", status: "CONFIRMED", team: "A", position: "All-Rounder", checked_in: 1 },
    { id: "prt_10", match_id: "mat_hsr_cricket", user_id: "usr_kabir", status: "CONFIRMED", team: "B", position: "Bowler", checked_in: 0 },
    { id: "prt_11", match_id: "mat_kora_badminton", user_id: "usr_riya", status: "CONFIRMED", team: "A", position: "Net Player", checked_in: 1 },
    { id: "prt_12", match_id: "mat_kora_badminton", user_id: "usr_sana", status: "CONFIRMED", team: "B", position: "Baseline", checked_in: 0 },
    { id: "prt_13", match_id: "mat_jayanagar_hoops", user_id: "usr_ananya", status: "CONFIRMED", team: "A", position: "Point Guard", checked_in: 1 },
    { id: "prt_14", match_id: "mat_jayanagar_hoops", user_id: "usr_aarav", status: "CONFIRMED", team: "B", position: "Wing", checked_in: 0 },
  ];

  const insertPart = db.prepare(
    "INSERT INTO match_participants (id, match_id, user_id, status, team, position, checked_in, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  for (const p of participants) {
    insertPart.run(p.id, p.match_id, p.user_id, p.status, p.team, p.position, p.checked_in, now);
  }

  // Seed chat messages
  const messages = [
    {
      id: "msg_1",
      match_id: "mat_indira_6v6",
      user_id: "usr_aarav",
      body: "Pitch 1 is booked under TRF-77A19! Try to arrive 10 mins early for warmups.",
      kind: "CHAT",
    },
    {
      id: "msg_2",
      match_id: "mat_indira_6v6",
      user_id: "usr_dev",
      body: "Bringing neon & black bibs. Anyone claiming the electrolyte cooler?",
      kind: "CHAT",
    },
    {
      id: "msg_3",
      match_id: "mat_cubbon_morning",
      user_id: "usr_dev",
      body: "Meet near the Bandstand gate at 6:50 AM sharp so we grab the flattest grass patch.",
      kind: "CHAT",
    },
  ];
  const insertMsg = db.prepare(
    "INSERT INTO match_messages (id, match_id, user_id, body, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const m of messages) {
    insertMsg.run(m.id, m.match_id, m.user_id, m.body, m.kind, now);
  }

  // Seed reviews
  const reviews = [
    {
      id: "rev_1",
      venue_id: "ven_arena77",
      user_id: "usr_aarav",
      rating: 5,
      comment: "Best floodlights in Indiranagar. Turf cushioning saves your knees on back-to-back games.",
    },
    {
      id: "rev_2",
      venue_id: "ven_arena77",
      user_id: "usr_dev",
      rating: 5,
      comment: "Clean locker rooms and super responsive staff. Parking is easy even at 8 PM.",
    },
    {
      id: "rev_3",
      venue_id: "ven_koracourt",
      user_id: "usr_riya",
      rating: 5,
      comment: "Zero glare lighting and proper wooden subfloor. Great for doubles mixers.",
    },
    {
      id: "rev_4",
      venue_id: "ven_cubbon",
      user_id: "usr_sana",
      rating: 5,
      comment: "Nothing beats early morning football under the trees. Completely free and welcoming.",
    },
    {
      id: "rev_5",
      venue_id: "ven_hsrpitch",
      user_id: "usr_vikram",
      rating: 5,
      comment: "True bounce mat for box cricket and digital scoreboard makes tournaments super fun.",
    },
    {
      id: "rev_6",
      venue_id: "ven_kittur",
      user_id: "usr_ananya",
      rating: 4,
      comment: "Solid rims and nets, lively evening pickup culture every day.",
    },
    {
      id: "rev_7",
      venue_id: "ven_whitefield",
      user_id: "usr_kabir",
      rating: 5,
      comment: "Huge 9v9 pitch with cooling cork infill. Worth the drive for weekend squad fixtures.",
    },
  ];
  const insertRev = db.prepare(
    "INSERT INTO venue_reviews (id, venue_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const r of reviews) {
    insertRev.run(r.id, r.venue_id, r.user_id, r.rating, r.comment, now);
  }

  // Seed squads
  const squads = [
    {
      id: "sqd_indira_fc",
      name: "Indiranagar Night Owls FC",
      slug: "indiranagar-night-owls-fc",
      sport: "Football",
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      description: "Weekly 6v6 & 7v7 floodlight squad playing competitive friendlies across East Bengaluru.",
      captain_id: "usr_aarav",
      badge_color: "#059669",
      wins: 14,
      matches_count: 19,
    },
    {
      id: "sqd_hsr_strikers",
      name: "HSR Sixers Club",
      slug: "hsr-sixers-club",
      sport: "Cricket",
      city: "Bengaluru",
      neighborhood: "HSR Layout",
      description: "Box cricket specialists hosting Friday night knockout fixtures and weekend turf leagues.",
      captain_id: "usr_vikram",
      badge_color: "#d97706",
      wins: 11,
      matches_count: 15,
    },
    {
      id: "sqd_kora_shuttlers",
      name: "Kora Smash Collective",
      slug: "kora-smash-collective",
      sport: "Badminton",
      city: "Bengaluru",
      neighborhood: "Koramangala",
      description: "Morning & evening badminton doubles rotation group open to intermediate+ players.",
      captain_id: "usr_riya",
      badge_color: "#0284c7",
      wins: 22,
      matches_count: 28,
    },
  ];
  const insertSquad = db.prepare(
    `INSERT INTO squads (id, name, slug, sport, city, neighborhood, description, captain_id, badge_color, wins, matches_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertSqMember = db.prepare(
    "INSERT INTO squad_members (squad_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)"
  );
  for (const s of squads) {
    insertSquad.run(
      s.id,
      s.name,
      s.slug,
      s.sport,
      s.city,
      s.neighborhood,
      s.description,
      s.captain_id,
      s.badge_color,
      s.wins,
      s.matches_count,
      now
    );
    insertSqMember.run(s.id, s.captain_id, "CAPTAIN", now);
  }
  insertSqMember.run("sqd_indira_fc", "usr_dev", "MEMBER", now);
  insertSqMember.run("sqd_indira_fc", "usr_kabir", "MEMBER", now);
  insertSqMember.run("sqd_kora_shuttlers", "usr_sana", "MEMBER", now);

  // Seed a pending invite
  db.prepare(
    `INSERT INTO match_invites (id, match_id, sender_id, recipient_id, status, message, created_at)
     VALUES (?, ?, ?, ?, 'PENDING', ?, ?)`
  ).run(
    "inv_seed_1",
    "mat_indira_6v6",
    "usr_aarav",
    "usr_riya",
    "Hey Riya! We need one more agile player for tonight's 6v6 at Arena 77.",
    now
  );

  seedMultiCityExpansion(db);
}

export function seedMultiCityExpansion(db: DatabaseSync): void {
  const now = new Date().toISOString();
  const today = getTodayIsoDate();
  const tomorrow = addDaysIsoDate(today, 1);
  const dayAfter = addDaysIsoDate(today, 2);
  const demoPassHash = hashDemoPassword("turffing123");

  const extraUsers = [
    {
      id: "usr_rohan_mum",
      name: "Rohan Desai",
      email: "rohan.mum@turffing.app",
      role: "PLAYER",
      city: "Mumbai",
      neighborhood: "Bandra West",
      bio: "5v5 winger & weekend box cricket host across Bandra and Lower Parel.",
      primary_sport: "Football",
      preferred_position: "FWD",
      skill_level: "COMPETITIVE",
      reliability_score: 97,
      matches_played: 38,
      avatar_color: "#0284c7",
    },
    {
      id: "usr_zoya_del",
      name: "Zoya Khan",
      email: "zoya.del@turffing.app",
      role: "PLAYER",
      city: "Delhi NCR",
      neighborhood: "Hauz Khas",
      bio: "Pickleball & badminton doubles organizer in South Delhi.",
      primary_sport: "Pickleball",
      preferred_position: "Doubles",
      skill_level: "INTERMEDIATE",
      reliability_score: 99,
      matches_played: 29,
      avatar_color: "#e11d48",
    },
    {
      id: "usr_arjun_hyd",
      name: "Arjun Reddy",
      email: "arjun.hyd@turffing.app",
      role: "PLAYER",
      city: "Hyderabad",
      neighborhood: "Jubilee Hills",
      bio: "Box cricket captain & evening 7v7 midfielder in Gachibowli.",
      primary_sport: "Cricket",
      preferred_position: "All-Rounder",
      skill_level: "COMPETITIVE",
      reliability_score: 96,
      matches_played: 34,
      avatar_color: "#d97706",
    },
    {
      id: "usr_meera_pun",
      name: "Meera Kulkarni",
      email: "meera.pun@turffing.app",
      role: "PLAYER",
      city: "Pune",
      neighborhood: "Koregaon Park",
      bio: "Morning basketball & tennis regular at Deccan and KP courts.",
      primary_sport: "Basketball",
      preferred_position: "Guard",
      skill_level: "INTERMEDIATE",
      reliability_score: 98,
      matches_played: 22,
      avatar_color: "#7c3aed",
    },
  ];

  const insertUser = db.prepare(
    `INSERT OR IGNORE INTO users (
      id, name, email, password_hash, role, city, neighborhood, bio,
      primary_sport, preferred_position, skill_level, reliability_score, matches_played, avatar_color, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const u of extraUsers) {
    insertUser.run(
      u.id,
      u.name,
      u.email,
      demoPassHash,
      u.role,
      u.city,
      u.neighborhood,
      u.bio,
      u.primary_sport,
      u.preferred_position,
      u.skill_level,
      u.reliability_score,
      u.matches_played,
      u.avatar_color,
      now
    );
  }

  const extraVenues = [
    {
      id: "ven_mumbai_bandra",
      slug: "bandra-bay-turf-mumbai",
      name: "Bandra Bay Rooftop Turf",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Mumbai",
      neighborhood: "Bandra West",
      address: "Carter Road Promenade, Bandra West, Mumbai",
      latitude: 19.0607,
      longitude: 72.8265,
      surface: "FIFA Pro 50mm Sea-Breeze AstroTurf",
      dimensions: "40m × 22m (6v6)",
      capacity: 16,
      hourly_rate: 2000,
      peak_hourly_rate: 2800,
      peak_hours: [18, 19, 20, 21, 22],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Sea Breeze Deck", "Changing Rooms", "Bibs & Balls", "Valet Parking"],
      description: "Iconic Carter Road floodlit turf overlooking the sea with cushioned shockpad and evening 6v6 leagues.",
      rating: 4.9,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_mumbai_shivaji",
      slug: "shivaji-park-maidan-mumbai",
      name: "Shivaji Park Public Maidan",
      kind: "PUBLIC_GROUND",
      sport_types: ["Cricket", "Football"],
      city: "Mumbai",
      neighborhood: "Dadar West",
      address: "Veer Savarkar Marg, Shivaji Park, Dadar",
      latitude: 19.0273,
      longitude: 72.8386,
      surface: "Natural Open Ground & Clay",
      dimensions: "Full Open Maidan",
      capacity: 30,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 19,
      amenities: ["Free Public Access", "Morning Shade", "Water Fountain", "Seating"],
      description: "Historic Mumbai community ground for sunrise tennis-ball cricket nets and open pickup football.",
      rating: 4.7,
      review_count: 1,
      owner_id: "usr_rohan_mum",
    },
    {
      id: "ven_delhi_gurugram",
      slug: "cyberhub-arena-delhi-ncr",
      name: "DLF Phase 3 Floodlight Arena",
      kind: "TURF",
      sport_types: ["Football", "Cricket", "Pickleball"],
      city: "Delhi NCR",
      neighborhood: "Gurugram",
      address: "Moulsari Avenue, DLF Phase 3, Gurugram",
      latitude: 28.495,
      longitude: 77.095,
      surface: "FIFA 2-Star 55mm Turf + Acrylic Courts",
      dimensions: "48m × 28m (7v7)",
      capacity: 20,
      hourly_rate: 1900,
      peak_hourly_rate: 2600,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Cafe", "Parking", "Locker Rooms", "Equipment Rental"],
      description: "Premier NCR corporate & evening pickup turf complex with dual 7v7 pitches and pickleball lanes.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_delhi_nehrupark",
      slug: "nehru-park-commons-delhi",
      name: "Nehru Park Community Pitch",
      kind: "PUBLIC_GROUND",
      sport_types: ["Football", "Basketball", "Volleyball"],
      city: "Delhi NCR",
      neighborhood: "Chanakyapuri",
      address: "Niti Marg, Chanakyapuri, New Delhi",
      latitude: 28.591,
      longitude: 77.193,
      surface: "Lush Park Grass & Outdoor Court",
      dimensions: "Open Park Field",
      capacity: 26,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 20,
      amenities: ["Free Public Access", "Running Track", "Drinking Water", "Park Parking"],
      description: "Central Delhi's favorite sunrise pickup spot for friendly 7v7 football and outdoor basketball.",
      rating: 4.6,
      review_count: 1,
      owner_id: "usr_zoya_del",
    },
    {
      id: "ven_hyd_gachibowli",
      slug: "hitex-turf-zone-hyderabad",
      name: "Gachibowli Turf & Box Zone",
      kind: "TURF",
      sport_types: ["Cricket", "Football", "Badminton"],
      city: "Hyderabad",
      neighborhood: "Gachibowli",
      address: "Financial District Road, Gachibowli, Hyderabad",
      latitude: 17.4401,
      longitude: 78.3489,
      surface: "High-Density Hybrid Turf + BWF Mats",
      dimensions: "45m × 26m",
      capacity: 18,
      hourly_rate: 1500,
      peak_hourly_rate: 2100,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Digital Scoreboard", "Free Parking", "Showers"],
      description: "Late-evening tech-corridor turf arena hosting box cricket rivalries and 6v6 football.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_pune_kp",
      slug: "kp-courtyard-turf-pune",
      name: "KP Riverfront Turf & Hoops",
      kind: "TURF",
      sport_types: ["Football", "Basketball", "Pickleball"],
      city: "Pune",
      neighborhood: "Koregaon Park",
      address: "Lane 7, Koregaon Park, Pune",
      latitude: 18.5362,
      longitude: 73.8939,
      surface: "50mm Cork Turf + FIBA Acrylic Court",
      dimensions: "40m × 22m",
      capacity: 16,
      hourly_rate: 1400,
      peak_hourly_rate: 1900,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Cafe", "Drinking Water", "Parking"],
      description: "Tree-lined Koregaon Park turf & full-court hoops hub for evening pickup squads.",
      rating: 4.9,
      review_count: 1,
      owner_id: "usr_kabir",
    },
  ];

  const insertVenue = db.prepare(
    `INSERT OR IGNORE INTO venues (
      id, slug, name, kind, sport_types, city, neighborhood, address, latitude, longitude,
      surface, dimensions, capacity, hourly_rate, peak_hourly_rate, peak_hours,
      open_hour, close_hour, amenities, description, rating, review_count, owner_id, verified, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const v of extraVenues) {
    insertVenue.run(
      v.id,
      v.slug,
      v.name,
      v.kind,
      JSON.stringify(v.sport_types),
      v.city,
      v.neighborhood,
      v.address,
      v.latitude,
      v.longitude,
      v.surface,
      v.dimensions,
      v.capacity,
      v.hourly_rate,
      v.peak_hourly_rate,
      JSON.stringify(v.peak_hours),
      v.open_hour,
      v.close_hour,
      JSON.stringify(v.amenities),
      v.description,
      v.rating,
      v.review_count,
      v.owner_id,
      now
    );
  }

  const extraMatches = [
    {
      id: "mat_mum_bandra_6v6",
      title: "Bandra Carter Rd Twilight 6v6",
      sport: "Football",
      format: "6v6",
      venue_id: "ven_mumbai_bandra",
      host_id: "usr_rohan_mum",
      date: today,
      start_hour: 20,
      duration_hours: 1,
      max_players: 12,
      cost_per_player: 235,
      skill_level: "COMPETITIVE",
      description: "Fast sea-breeze 6v6 on Bandra Bay turf. Bring turf trainers and dark/light tops.",
    },
    {
      id: "mat_del_pickleball",
      title: "Gurugram Evening Pickleball Mixer",
      sport: "Pickleball",
      format: "Doubles",
      venue_id: "ven_delhi_gurugram",
      host_id: "usr_zoya_del",
      date: tomorrow,
      start_hour: 19,
      duration_hours: 1,
      max_players: 8,
      cost_per_player: 250,
      skill_level: "INTERMEDIATE",
      description: "Rotating doubles across two floodlit courts. Paddles available at the desk.",
    },
    {
      id: "mat_hyd_box_cricket",
      title: "Gachibowli Friday Night Box Cricket",
      sport: "Cricket",
      format: "7v7 Box Cricket",
      venue_id: "ven_hyd_gachibowli",
      host_id: "usr_arjun_hyd",
      date: tomorrow,
      start_hour: 20,
      duration_hours: 2,
      max_players: 14,
      cost_per_player: 300,
      skill_level: "COMPETITIVE",
      description: "Under-lights 8-over knockout format. Heavy tennis balls & bats ready.",
    },
    {
      id: "mat_pun_kp_hoops",
      title: "KP Sunset 5v5 Basketball Run",
      sport: "Basketball",
      format: "5v5 Full Court",
      venue_id: "ven_pune_kp",
      host_id: "usr_meera_pun",
      date: dayAfter,
      start_hour: 18,
      duration_hours: 1,
      max_players: 10,
      cost_per_player: 190,
      skill_level: "INTERMEDIATE",
      description: "Competitive full-court run in Koregaon Park. Winners stay on!",
    },
  ];

  const insertMatch = db.prepare(
    `INSERT OR IGNORE INTO matches (
      id, title, sport, format, venue_id, booking_id, host_id, date, start_hour, duration_hours,
      max_players, cost_per_player, skill_level, visibility, status, description, checklist, created_at
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'PUBLIC', 'OPEN', ?, '[]', ?)`
  );
  const insertPart = db.prepare(
    "INSERT OR IGNORE INTO match_participants (id, match_id, user_id, status, team, position, checked_in, joined_at) VALUES (?, ?, ?, 'CONFIRMED', 'A', 'FLEX', 1, ?)"
  );

  for (const m of extraMatches) {
    insertMatch.run(
      m.id,
      m.title,
      m.sport,
      m.format,
      m.venue_id,
      m.host_id,
      m.date,
      m.start_hour,
      m.duration_hours,
      m.max_players,
      m.cost_per_player,
      m.skill_level,
      m.description,
      now
    );
    insertPart.run(`prt_${m.id}`, m.id, m.host_id, now);
  }

  const extraSquads = [
    {
      id: "sqd_mum_bandra",
      name: "Bandra Ballers FC",
      slug: "bandra-ballers-fc",
      sport: "Football",
      city: "Mumbai",
      neighborhood: "Bandra West",
      description: "Weekly Carter Road 6v6 & 7v7 turf regulars.",
      captain_id: "usr_rohan_mum",
      badge_color: "#0284c7",
      wins: 9,
      matches_count: 12,
    },
    {
      id: "sqd_del_dink",
      name: "NCR Dink & Smash",
      slug: "ncr-dink-and-smash",
      sport: "Pickleball",
      city: "Delhi NCR",
      neighborhood: "Hauz Khas",
      description: "South Delhi & Gurugram pickleball & badminton community club.",
      captain_id: "usr_zoya_del",
      badge_color: "#e11d48",
      wins: 16,
      matches_count: 20,
    },
    {
      id: "sqd_hyd_strikers",
      name: "Cyberabad Box Strikers",
      slug: "cyberabad-box-strikers",
      sport: "Cricket",
      city: "Hyderabad",
      neighborhood: "Gachibowli",
      description: "Evening floodlight box cricket squad in West Hyderabad.",
      captain_id: "usr_arjun_hyd",
      badge_color: "#d97706",
      wins: 12,
      matches_count: 16,
    },
    {
      id: "sqd_pun_kp",
      name: "KP Rim Runners",
      slug: "kp-rim-runners",
      sport: "Basketball",
      city: "Pune",
      neighborhood: "Koregaon Park",
      description: "Full-court basketball pickup group playing twice a week in Pune.",
      captain_id: "usr_meera_pun",
      badge_color: "#7c3aed",
      wins: 8,
      matches_count: 11,
    },
  ];

  const insertSquad = db.prepare(
    `INSERT OR IGNORE INTO squads (id, name, slug, sport, city, neighborhood, description, captain_id, badge_color, wins, matches_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertSqMember = db.prepare(
    "INSERT OR IGNORE INTO squad_members (squad_id, user_id, role, joined_at) VALUES (?, ?, 'CAPTAIN', ?)"
  );
  for (const s of extraSquads) {
    insertSquad.run(
      s.id,
      s.name,
      s.slug,
      s.sport,
      s.city,
      s.neighborhood,
      s.description,
      s.captain_id,
      s.badge_color,
      s.wins,
      s.matches_count,
      now
    );
    insertSqMember.run(s.id, s.captain_id, now);
  }

  seedExpandedTurfsData(db);
}

export function seedExpandedTurfsData(db: DatabaseSync): void {
  const now = new Date().toISOString();
  const today = getTodayIsoDate();
  const tomorrow = addDaysIsoDate(today, 1);
  const dayAfter = addDaysIsoDate(today, 2);

  const moreVenues = [
    {
      id: "ven_blr_koramangala_sky",
      slug: "skyline-5s-koramangala-bengaluru",
      name: "Skyline 5s Rooftop Turf",
      kind: "TURF",
      sport_types: ["Football", "Pickleball"],
      city: "Bengaluru",
      neighborhood: "Koramangala 5th Block",
      address: "60 Feet Road, 5th Block, Koramangala, Bengaluru",
      latitude: 12.9341,
      longitude: 77.6269,
      surface: "FIFA Quality 50mm AstroTurf + Rooftop Cushion",
      dimensions: "36m × 20m (5v5 / 6v6)",
      capacity: 14,
      hourly_rate: 1500,
      peak_hourly_rate: 2000,
      peak_hours: [18, 19, 20, 21, 22],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Rooftop Cafe", "Bibs & Balls", "Drinking Water", "Locker Rooms"],
      description: "Elevated open-air 5v5 football turf and two rooftop pickleball courts in the heart of Koramangala.",
      rating: 4.9,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_blr_sarjapur_pro",
      slug: "bellandur-kickoff-park-bengaluru",
      name: "Bellandur Kickoff Turf Park",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Bengaluru",
      neighborhood: "Bellandur",
      address: "Sarjapur-ORR Junction, Bellandur, Bengaluru",
      latitude: 12.9279,
      longitude: 77.6762,
      surface: "FIFA 2-Star 55mm Cork-Infill Turf",
      dimensions: "50m × 30m (7v7 / 8v8)",
      capacity: 20,
      hourly_rate: 1700,
      peak_hourly_rate: 2300,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Free Parking", "Showers", "First Aid", "Dugouts"],
      description: "Wide 7v7 & box cricket complex near ORR tech parks with cool cork-infill turf and ample parking.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_blr_yelahanka_open",
      slug: "hebbal-lakefront-ground-bengaluru",
      name: "Hebbal Lakefront Sports Ground",
      kind: "PUBLIC_GROUND",
      sport_types: ["Football", "Volleyball", "Cricket"],
      city: "Bengaluru",
      neighborhood: "Hebbal",
      address: "Lakeview Park Road, Hebbal, Bengaluru",
      latitude: 13.0358,
      longitude: 77.597,
      surface: "Natural Park Grass & Clay Court",
      dimensions: "70m × 45m Open Field",
      capacity: 28,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 19,
      amenities: ["Free Public Access", "Morning Shade", "Jogging Loop", "Drinking Water"],
      description: "Breezy North Bengaluru public park field popular for early morning 8v8 football and community volleyball.",
      rating: 4.6,
      review_count: 0,
      owner_id: "usr_aarav",
    },
    {
      id: "ven_mum_lowerparel",
      slug: "mill-district-turf-lower-parel-mumbai",
      name: "Mill District Floodlight Turf",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Mumbai",
      neighborhood: "Lower Parel",
      address: "Senapati Bapat Marg, Lower Parel, Mumbai",
      latitude: 18.9977,
      longitude: 72.8286,
      surface: "FIFA Pro 50mm Shockpad Turf",
      dimensions: "44m × 24m (6v6 / 7v7)",
      capacity: 18,
      hourly_rate: 2200,
      peak_hourly_rate: 3000,
      peak_hours: [18, 19, 20, 21, 22],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "AC Lounge", "Showers", "Bibs & Balls", "Paid Parking"],
      description: "Central Mumbai corporate & nightlife turf arena with pro-grade LED floodlights and dual pitch dividers.",
      rating: 4.9,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_mum_powai",
      slug: "powai-lakeside-turf-mumbai",
      name: "Powai Lakeside Turf & Pickle",
      kind: "TURF",
      sport_types: ["Football", "Cricket", "Pickleball"],
      city: "Mumbai",
      neighborhood: "Powai",
      address: "Hiranandani Gardens, Adi Shankaracharya Marg, Powai",
      latitude: 19.1197,
      longitude: 72.9051,
      surface: "Hybrid 50mm AstroTurf + Pro Acrylic",
      dimensions: "40m × 22m + 2 Courts",
      capacity: 18,
      hourly_rate: 1800,
      peak_hourly_rate: 2500,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Cafe", "Equipment Rental", "Free Parking", "Drinking Water"],
      description: "Scenic Hiranandani turf complex pairing a 6v6 football/box cricket cage with dedicated evening pickleball.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_mum_andheri",
      slug: "andheri-sports-arena-mumbai",
      name: "Andheri West Courts & Turf",
      kind: "TURF",
      sport_types: ["Badminton", "Basketball", "Tennis"],
      city: "Mumbai",
      neighborhood: "Andheri West",
      address: "Veera Desai Road, Andheri West, Mumbai",
      latitude: 19.1304,
      longitude: 72.8312,
      surface: "Cushioned Wooden Courts + FIBA Acrylic",
      dimensions: "4 Indoor Courts + 1 Hoop Court",
      capacity: 22,
      hourly_rate: 850,
      peak_hourly_rate: 1200,
      peak_hours: [7, 8, 18, 19, 20, 21],
      open_hour: 6,
      close_hour: 22,
      amenities: ["Air Cooled", "Racket Rental", "Showers", "Pro Shop", "CCTV"],
      description: "Multi-court indoor racquet and basketball arena in Andheri West with anti-glare lighting and coaching bays.",
      rating: 4.7,
      review_count: 0,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_del_vasantkunj",
      slug: "south-delhi-strike-turf-vasant-kunj",
      name: "South Delhi Strike Turf",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Delhi NCR",
      neighborhood: "Vasant Kunj",
      address: "Nelson Mandela Marg, Vasant Kunj, New Delhi",
      latitude: 28.5293,
      longitude: 77.1536,
      surface: "FIFA Quality Pro 50mm Turf",
      dimensions: "45m × 25m (7v7)",
      capacity: 18,
      hourly_rate: 1800,
      peak_hourly_rate: 2400,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Parking", "Locker Rooms", "Drinking Water", "Dugouts"],
      description: "High-enclosure 7v7 football and box cricket arena serving Vasant Kunj, Hauz Khas, and Saket.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_del_noida",
      slug: "sector-62-ace-turf-noida-delhi-ncr",
      name: "Sector 62 Ace Turf & Padel",
      kind: "TURF",
      sport_types: ["Football", "Pickleball", "Tennis"],
      city: "Delhi NCR",
      neighborhood: "Noida Sector 62",
      address: "Institutional Area, Sector 62, Noida",
      latitude: 28.6279,
      longitude: 77.3649,
      surface: "50mm All-Weather Turf + Acrylic Courts",
      dimensions: "42m × 22m + 3 Courts",
      capacity: 20,
      hourly_rate: 1600,
      peak_hourly_rate: 2200,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Cafe", "Equipment Rental", "Free Parking"],
      description: "East NCR multisport hub featuring floodlit 6v6 turf pitches, pickleball lanes, and hard tennis courts.",
      rating: 4.7,
      review_count: 0,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_hyd_jubilee",
      slug: "jubilee-hills-rooftop-pitch-hyderabad",
      name: "Jubilee Hills Rooftop Pitch",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Hyderabad",
      neighborhood: "Jubilee Hills",
      address: "Road No. 36, Jubilee Hills, Hyderabad",
      latitude: 17.4326,
      longitude: 78.4071,
      surface: "FIFA 50mm Cooling AstroTurf",
      dimensions: "40m × 22m (6v6)",
      capacity: 16,
      hourly_rate: 1600,
      peak_hourly_rate: 2200,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Rooftop Lounge", "Bibs & Balls", "Valet Parking"],
      description: "Elevated Jubilee Hills turf with zero-glare stadium LEDs and crisp bounce for box cricket and 6v6.",
      rating: 4.9,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_hyd_indirapark",
      slug: "indira-park-sports-oval-hyderabad",
      name: "Indira Park Public Sports Oval",
      kind: "PUBLIC_GROUND",
      sport_types: ["Football", "Cricket", "Volleyball"],
      city: "Hyderabad",
      neighborhood: "Lower Tank Bund",
      address: "Domalguda, Lower Tank Bund, Hyderabad",
      latitude: 17.4126,
      longitude: 78.481,
      surface: "Natural Open Grass & Clay",
      dimensions: "75m × 50m Open Field",
      capacity: 30,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 19,
      amenities: ["Free Public Access", "Morning Shade", "Water Fountain", "Park Track"],
      description: "Popular Central Hyderabad community ground for sunrise 7v7 football and weekend tennis-ball cricket.",
      rating: 4.6,
      review_count: 0,
      owner_id: "usr_arjun_hyd",
    },
    {
      id: "ven_pun_baner",
      slug: "baner-hills-pro-turf-pune",
      name: "Baner Hills Pro Turf",
      kind: "TURF",
      sport_types: ["Football", "Cricket"],
      city: "Pune",
      neighborhood: "Baner",
      address: "Pancard Club Road, Baner, Pune",
      latitude: 18.559,
      longitude: 73.7868,
      surface: "FIFA Pro 50mm AstroTurf",
      dimensions: "46m × 26m (7v7)",
      capacity: 18,
      hourly_rate: 1500,
      peak_hourly_rate: 2000,
      peak_hours: [18, 19, 20, 21],
      open_hour: 6,
      close_hour: 23,
      amenities: ["Floodlights", "Free Parking", "Showers", "First Aid", "Equipment Rental"],
      description: "West Pune's premier hillside turf complex built for high-intensity 7v7 football and evening box cricket.",
      rating: 4.8,
      review_count: 1,
      owner_id: "usr_kabir",
    },
    {
      id: "ven_pun_deccan",
      slug: "deccan-gymkhana-courts-pune",
      name: "Deccan Municipal Courts & Ground",
      kind: "PUBLIC_GROUND",
      sport_types: ["Basketball", "Tennis", "Pickleball"],
      city: "Pune",
      neighborhood: "Deccan Gymkhana",
      address: "Prabhat Road Lane 2, Deccan Gymkhana, Pune",
      latitude: 18.5158,
      longitude: 73.8414,
      surface: "Outdoor FIBA Concrete & Acrylic",
      dimensions: "2 Full Outdoor Courts",
      capacity: 20,
      hourly_rate: 0,
      peak_hourly_rate: 0,
      peak_hours: [],
      open_hour: 6,
      close_hour: 21,
      amenities: ["Free Public Access", "Evening Lights", "Drinking Water", "Benches"],
      description: "Historic Pune community courts buzzing with daily 5v5 basketball runs and morning pickleball mixers.",
      rating: 4.7,
      review_count: 0,
      owner_id: "usr_meera_pun",
    },
  ];

  const insertVenue = db.prepare(
    `INSERT OR IGNORE INTO venues (
      id, slug, name, kind, sport_types, city, neighborhood, address, latitude, longitude,
      surface, dimensions, capacity, hourly_rate, peak_hourly_rate, peak_hours,
      open_hour, close_hour, amenities, description, rating, review_count, owner_id, verified, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const v of moreVenues) {
    insertVenue.run(
      v.id,
      v.slug,
      v.name,
      v.kind,
      JSON.stringify(v.sport_types),
      v.city,
      v.neighborhood,
      v.address,
      v.latitude,
      v.longitude,
      v.surface,
      v.dimensions,
      v.capacity,
      v.hourly_rate,
      v.peak_hourly_rate,
      JSON.stringify(v.peak_hours),
      v.open_hour,
      v.close_hour,
      JSON.stringify(v.amenities),
      v.description,
      v.rating,
      v.review_count,
      v.owner_id,
      now
    );
  }

  const moreMatches = [
    {
      id: "mat_blr_skyline_5v5",
      title: "Koramangala Skyline 5v5 Express",
      sport: "Football",
      format: "5v5",
      venue_id: "ven_blr_koramangala_sky",
      host_id: "usr_aarav",
      date: tomorrow,
      start_hour: 20,
      duration_hours: 1,
      max_players: 10,
      cost_per_player: 200,
      skill_level: "INTERMEDIATE",
      description: "Fast 1-hour rooftop 5v5 under floodlights. Flats or turf studs only!",
    },
    {
      id: "mat_mum_parel_7v7",
      title: "Lower Parel Corporate 7v7 Clash",
      sport: "Football",
      format: "7v7",
      venue_id: "ven_mum_lowerparel",
      host_id: "usr_rohan_mum",
      date: tomorrow,
      start_hour: 21,
      duration_hours: 1,
      max_players: 14,
      cost_per_player: 215,
      skill_level: "COMPETITIVE",
      description: "High-intensity 7v7 in Mill District. Keepers rotate or play dedicated.",
    },
    {
      id: "mat_del_vk_cricket",
      title: "South Delhi Under-Lights Box Cricket",
      sport: "Cricket",
      format: "7v7 Box Cricket",
      venue_id: "ven_del_vasantkunj",
      host_id: "usr_zoya_del",
      date: dayAfter,
      start_hour: 19,
      duration_hours: 2,
      max_players: 14,
      cost_per_player: 345,
      skill_level: "INTERMEDIATE",
      description: "8-over innings knockout in Vasant Kunj. All equipment provided at turf.",
    },
    {
      id: "mat_hyd_jubilee_6v6",
      title: "Jubilee Hills Skyline 6v6",
      sport: "Football",
      format: "6v6",
      venue_id: "ven_hyd_jubilee",
      host_id: "usr_arjun_hyd",
      date: today,
      start_hour: 20,
      duration_hours: 1,
      max_players: 12,
      cost_per_player: 185,
      skill_level: "COMPETITIVE",
      description: "Evening rooftop 6v6 on Road No. 36. Bibs and water cooler ready.",
    },
    {
      id: "mat_pun_baner_cricket",
      title: "Baner Hills Sunday Box Cricket",
      sport: "Cricket",
      format: "8v8 Box Cricket",
      venue_id: "ven_pun_baner",
      host_id: "usr_meera_pun",
      date: tomorrow,
      start_hour: 18,
      duration_hours: 2,
      max_players: 16,
      cost_per_player: 250,
      skill_level: "CASUAL",
      description: "Friendly mixed-skill evening box cricket session in Baner.",
    },
  ];

  const insertMatch = db.prepare(
    `INSERT OR IGNORE INTO matches (
      id, title, sport, format, venue_id, booking_id, host_id, date, start_hour, duration_hours,
      max_players, cost_per_player, skill_level, visibility, status, description, checklist, created_at
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, 'PUBLIC', 'OPEN', ?, '[]', ?)`
  );
  const insertPart = db.prepare(
    "INSERT OR IGNORE INTO match_participants (id, match_id, user_id, status, team, position, checked_in, joined_at) VALUES (?, ?, ?, 'CONFIRMED', 'A', 'FLEX', 1, ?)"
  );

  for (const m of moreMatches) {
    insertMatch.run(
      m.id,
      m.title,
      m.sport,
      m.format,
      m.venue_id,
      m.host_id,
      m.date,
      m.start_hour,
      m.duration_hours,
      m.max_players,
      m.cost_per_player,
      m.skill_level,
      m.description,
      now
    );
    insertPart.run(`prt_${m.id}`, m.id, m.host_id, now);
  }

  const moreReviews = [
    {
      id: "rev_exp_1",
      venue_id: "ven_blr_koramangala_sky",
      user_id: "usr_aarav",
      rating: 5,
      comment: "Great rooftop breeze and fast-paced 5v5 enclosure right off 60 Feet Road.",
    },
    {
      id: "rev_exp_2",
      venue_id: "ven_blr_sarjapur_pro",
      user_id: "usr_vikram",
      rating: 5,
      comment: "Huge 7v7 space with zero mud even after rain. Easy parking near Bellandur.",
    },
    {
      id: "rev_exp_3",
      venue_id: "ven_mum_lowerparel",
      user_id: "usr_rohan_mum",
      rating: 5,
      comment: "Top-tier shockpad turf in Lower Parel. Worth it for post-work evening matches.",
    },
    {
      id: "rev_exp_4",
      venue_id: "ven_mum_powai",
      user_id: "usr_rohan_mum",
      rating: 5,
      comment: "Love combining 6v6 football with pickleball courts right next door.",
    },
    {
      id: "rev_exp_5",
      venue_id: "ven_del_vasantkunj",
      user_id: "usr_zoya_del",
      rating: 5,
      comment: "Bright floodlights and solid dugouts. Smooth check-in experience.",
    },
    {
      id: "rev_exp_6",
      venue_id: "ven_hyd_jubilee",
      user_id: "usr_arjun_hyd",
      rating: 5,
      comment: "Awesome Jubilee Hills skyline view while playing under the lights.",
    },
    {
      id: "rev_exp_7",
      venue_id: "ven_pun_baner",
      user_id: "usr_meera_pun",
      rating: 5,
      comment: "Clean showers, crisp turf bounce, and super friendly venue staff.",
    },
  ];
  const insertRev = db.prepare(
    "INSERT OR IGNORE INTO venue_reviews (id, venue_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const r of moreReviews) {
    insertRev.run(r.id, r.venue_id, r.user_id, r.rating, r.comment, now);
  }
}
