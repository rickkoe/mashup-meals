import { NextResponse } from "next/server";
import { updatePantryItem, deletePantryItem } from "@/lib/supabase/pantry";
import type { PantryItemCategory } from "@/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const updates = body as {
    name?: string;
    category?: PantryItemCategory;
    onHand?: boolean;
  };

  const item = await updatePantryItem(id, updates);
  if (!item) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }

  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ok = await deletePantryItem(id);
  if (!ok) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
