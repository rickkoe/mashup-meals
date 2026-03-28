import { NextResponse } from "next/server";
import { getUserPreferences, upsertUserPreferences } from "@/lib/supabase/preferences";
import type { Allergy, DietaryPreference } from "@/types";

export async function GET() {
  const preferences = await getUserPreferences();
  return NextResponse.json({ preferences });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { allergies, dietaryPreferences, dislikes } = body as {
    allergies: Allergy[];
    dietaryPreferences: DietaryPreference[];
    dislikes: string[];
  };

  const updated = await upsertUserPreferences({ allergies, dietaryPreferences, dislikes });
  if (!updated) {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }

  return NextResponse.json({ preferences: updated });
}
