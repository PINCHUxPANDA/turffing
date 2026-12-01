import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createSquad, listSquads } from "@/lib/db";
import { createSquadSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const squads = listSquads(user?.id, searchParams.get("city") ?? undefined);
  return NextResponse.json({ squads });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to create a squad" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createSquadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid squad details" }, { status: 400 });
    }

    const squad = createSquad(user.id, parsed.data);
    return NextResponse.json({ squad }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create squad" },
      { status: 400 }
    );
  }
}
