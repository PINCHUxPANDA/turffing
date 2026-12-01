import { describe, expect, it } from "vitest";
import {
  balanceTeams,
  calculateBookingPrice,
  calculateCostPerPlayer,
  formatCurrency,
  formatHourRange,
} from "../src/lib/domain";

describe("Turffing domain business logic", () => {
  it("calculates dynamic peak vs off-peak pricing for commercial turfs", () => {
    const turf = {
      kind: "TURF" as const,
      hourlyRate: 1600,
      peakHourlyRate: 2200,
      peakHours: [18, 19, 20],
      openHour: 6,
      closeHour: 23,
    };

    const mixed = calculateBookingPrice(turf, 17, 2);
    expect(mixed.valid).toBe(true);
    expect(mixed.totalAmount).toBe(1600 + 2200);
    expect(mixed.breakdown).toEqual([
      { hour: 17, price: 1600, isPeak: false },
      { hour: 18, price: 2200, isPeak: true },
    ]);
  });

  it("always prices public grounds at zero regardless of hours", () => {
    const park = {
      kind: "PUBLIC_GROUND" as const,
      hourlyRate: 1000,
      peakHourlyRate: 2000,
      peakHours: [18, 19],
      openHour: 6,
      closeHour: 20,
    };
    const res = calculateBookingPrice(park, 18, 2);
    expect(res.valid).toBe(true);
    expect(res.totalAmount).toBe(0);
    expect(formatCurrency(res.totalAmount)).toBe("Free");
  });

  it("rejects out-of-hours booking windows", () => {
    const turf = {
      kind: "TURF" as const,
      hourlyRate: 1200,
      peakHourlyRate: 1600,
      peakHours: [18, 19],
      openHour: 7,
      closeHour: 22,
    };
    expect(calculateBookingPrice(turf, 6, 1).valid).toBe(false);
    expect(calculateBookingPrice(turf, 21, 2).valid).toBe(false);
  });

  it("computes rounded-up per-player cost splits and formatted hour ranges", () => {
    expect(calculateCostPerPlayer(2200, 12)).toBe(184);
    expect(calculateCostPerPlayer(0, 12)).toBe(0);
    expect(formatHourRange(19, 2)).toBe("7:00 PM – 9:00 PM");
  });

  it("balances confirmed players into two equal-sized skill-matched teams", () => {
    const participants = [
      { id: "p1", userId: "u1", skillLevel: "PRO" as const, reliabilityScore: 99, status: "CONFIRMED" as const },
      { id: "p2", userId: "u2", skillLevel: "PRO" as const, reliabilityScore: 95, status: "CONFIRMED" as const },
      { id: "p3", userId: "u3", skillLevel: "CASUAL" as const, reliabilityScore: 98, status: "CONFIRMED" as const },
      { id: "p4", userId: "u4", skillLevel: "CASUAL" as const, reliabilityScore: 97, status: "CONFIRMED" as const },
      { id: "p5", userId: "u5", skillLevel: "INTERMEDIATE" as const, reliabilityScore: 90, status: "WAITLIST" as const },
    ];

    const assignments = balanceTeams(participants);
    expect(assignments.size).toBe(4); // waitlisted player excluded
    expect(assignments.get("p1")).not.toBe(assignments.get("p2"));
    expect(assignments.get("p3")).not.toBe(assignments.get("p4"));
  });
});
