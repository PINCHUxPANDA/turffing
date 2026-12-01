import { NextResponse } from "next/server";
import { listPlayers } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const players = listPlayers({
    sport: searchParams.get("sport") ?? undefined,
    skillLevel: searchParams.get("skillLevel") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    neighborhood: searchParams.get("neighborhood") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });
  return NextResponse.json({ players });
}
