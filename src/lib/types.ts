export type UserRole = "PLAYER" | "VENUE_OWNER" | "ADMIN";
export type SkillLevel = "CASUAL" | "INTERMEDIATE" | "COMPETITIVE" | "PRO";
export type VenueKind = "TURF" | "PUBLIC_GROUND";
export type SportType =
  | "Football"
  | "Cricket"
  | "Badminton"
  | "Basketball"
  | "Pickleball"
  | "Tennis"
  | "Volleyball";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  neighborhood: string;
  bio: string;
  primarySport: SportType;
  preferredPosition: string;
  skillLevel: SkillLevel;
  reliabilityScore: number;
  matchesPlayed: number;
  avatarColor: string;
  createdAt: string;
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  kind: VenueKind;
  sportTypes: SportType[];
  city: string;
  neighborhood: string;
  address: string;
  latitude: number;
  longitude: number;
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
  rating: number;
  reviewCount: number;
  ownerId: string;
  verified: boolean;
  createdAt: string;
}

export interface SlotStatusItem {
  hour: number;
  label: string;
  status: "AVAILABLE" | "PEAK" | "BOOKED" | "BLOCKED" | "YOUR_BOOKING";
  price: number;
  isPeak: boolean;
  bookingCode?: string;
  blockReason?: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  venueId: string;
  venueName?: string;
  venueSlug?: string;
  venueKind?: VenueKind;
  venueNeighborhood?: string;
  userId: string;
  userName?: string;
  date: string;
  startHour: number;
  durationHours: number;
  totalAmount: number;
  status: "CONFIRMED" | "CANCELLED";
  sport: SportType;
  notes: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  claimedByName: string | null;
}

export interface MatchSummary {
  id: string;
  title: string;
  sport: SportType;
  format: string;
  venueId: string;
  venueName: string;
  venueSlug: string;
  venueKind: VenueKind;
  venueNeighborhood: string;
  venueCity: string;
  bookingId: string | null;
  hostId: string;
  hostName: string;
  hostAvatarColor: string;
  date: string;
  startHour: number;
  durationHours: number;
  maxPlayers: number;
  confirmedCount: number;
  waitlistCount: number;
  costPerPlayer: number;
  skillLevel: SkillLevel;
  visibility: "PUBLIC" | "INVITE_ONLY";
  status: "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";
  description: string;
  checklist: ChecklistItem[];
  createdAt: string;
  userStatus?: "CONFIRMED" | "WAITLIST" | null;
}

export interface MatchParticipant {
  id: string;
  matchId: string;
  userId: string;
  name: string;
  avatarColor: string;
  skillLevel: SkillLevel;
  preferredPosition: string;
  reliabilityScore: number;
  status: "CONFIRMED" | "WAITLIST";
  team: "A" | "B" | "UNASSIGNED";
  position: string;
  checkedIn: boolean;
  joinedAt: string;
}

export interface MatchMessage {
  id: string;
  matchId: string;
  userId: string;
  userName: string;
  avatarColor: string;
  body: string;
  kind: "CHAT" | "SYSTEM";
  createdAt: string;
}

export interface VenueReview {
  id: string;
  venueId: string;
  userId: string;
  userName: string;
  avatarColor: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Squad {
  id: string;
  name: string;
  slug: string;
  sport: SportType;
  city: string;
  neighborhood: string;
  description: string;
  captainId: string;
  captainName: string;
  badgeColor: string;
  wins: number;
  matchesCount: number;
  memberCount: number;
  isMember?: boolean;
  createdAt: string;
}

export interface MatchInvite {
  id: string;
  matchId: string;
  matchTitle: string;
  matchDate: string;
  matchStartHour: number;
  sport: SportType;
  venueName: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  message: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  topic: string;
  message: string;
  createdAt: string;
}
