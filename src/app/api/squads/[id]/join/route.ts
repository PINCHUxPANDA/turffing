import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { toggleSquadMembership } from "@/lib/db";

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to join a squad" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const result = toggleSquadMembership(id, user.id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update squad membership" },
      { status: 400 }
    );
  }
}
