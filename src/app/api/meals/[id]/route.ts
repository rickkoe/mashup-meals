import { NextResponse } from "next/server";
import { toggleFavorite, deleteSavedMeal } from "@/lib/supabase/meals";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { isFavorite } = await request.json() as { isFavorite: boolean };

  const ok = await toggleFavorite(id, isFavorite);
  if (!ok) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ok = await deleteSavedMeal(id);
  if (!ok) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
