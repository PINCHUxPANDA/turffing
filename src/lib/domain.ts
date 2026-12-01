import type { MatchParticipant, SkillLevel, Venue } from "./types";

export const SKILL_WEIGHT: Record<SkillLevel, number> = {
  CASUAL: 1,
  INTERMEDIATE: 2,
  COMPETITIVE: 3,
  PRO: 4,
};

export function formatHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? "PM" : "AM";
  const h12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${h12}:00 ${suffix}`;
}

export function formatHourRange(startHour: number, durationHours: number): string {
  return `${formatHour(startHour)} – ${formatHour(startHour + durationHours)}`;
}

export function formatCurrency(amount: number): string {
  if (amount <= 0) return "Free";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function calculateBookingPrice(
  venue: Pick<Venue, "kind" | "hourlyRate" | "peakHourlyRate" | "peakHours" | "openHour" | "closeHour">,
  startHour: number,
  durationHours: number
): { valid: boolean; reason?: string; totalAmount: number; breakdown: { hour: number; price: number; isPeak: boolean }[] } {
  if (durationHours < 1 || durationHours > 4) {
    return { valid: false, reason: "Duration must be between 1 and 4 hours.", totalAmount: 0, breakdown: [] };
  }
  if (startHour < venue.openHour || startHour + durationHours > venue.closeHour) {
    return {
      valid: false,
      reason: `Selected window falls outside venue hours (${formatHour(venue.openHour)} – ${formatHour(venue.closeHour)}).`,
      totalAmount: 0,
      breakdown: [],
    };
  }

  const breakdown: { hour: number; price: number; isPeak: boolean }[] = [];
  let totalAmount = 0;

  for (let h = startHour; h < startHour + durationHours; h++) {
    if (venue.kind === "PUBLIC_GROUND") {
      breakdown.push({ hour: h, price: 0, isPeak: false });
      continue;
    }
    const isPeak = venue.peakHours.includes(h);
    const price = isPeak ? venue.peakHourlyRate : venue.hourlyRate;
    totalAmount += price;
    breakdown.push({ hour: h, price, isPeak });
  }

  return { valid: true, totalAmount, breakdown };
}

export function calculateCostPerPlayer(totalSlotCost: number, maxPlayers: number): number {
  if (totalSlotCost <= 0 || maxPlayers <= 0) return 0;
  return Math.ceil(totalSlotCost / maxPlayers);
}

/**
 * Balances confirmed match participants into Team A and Team B using a greedy
 * snake draft ordered by skill weight so both squads have fair skill parity.
 */
export function balanceTeams(
  participants: Pick<MatchParticipant, "id" | "userId" | "skillLevel" | "reliabilityScore" | "status">[]
): Map<string, "A" | "B"> {
  const confirmed = participants
    .filter((p) => p.status === "CONFIRMED")
    .sort((a, b) => {
      const diff = SKILL_WEIGHT[b.skillLevel] - SKILL_WEIGHT[a.skillLevel];
      if (diff !== 0) return diff;
      return b.reliabilityScore - a.reliabilityScore;
    });

  const assignments = new Map<string, "A" | "B">();
  let weightA = 0;
  let weightB = 0;
  let countA = 0;
  let countB = 0;

  for (const player of confirmed) {
    const w = SKILL_WEIGHT[player.skillLevel];
    if (countA < countB || (countA === countB && weightA <= weightB)) {
      assignments.set(player.id, "A");
      weightA += w;
      countA += 1;
    } else {
      assignments.set(player.id, "B");
      weightB += w;
      countB += 1;
    }
  }

  return assignments;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "TRF-";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysIsoDate(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}
