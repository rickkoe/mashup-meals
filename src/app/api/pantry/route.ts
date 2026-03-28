import { NextResponse } from "next/server";
import { getPantryItems, addPantryItem } from "@/lib/supabase/pantry";
import type { PantryItemCategory } from "@/types";

export async function GET() {
  const items = await getPantryItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, category, onHand } = body as {
    name: string;
    category: PantryItemCategory;
    onHand?: boolean;
  };

  if (!name || !category) {
    return NextResponse.json({ error: "Missing name or category" }, { status: 400 });
  }

  const item = await addPantryItem(name, category, onHand ?? true);
  if (!item) {
    return NextResponse.json({ error: "Failed to add item" }, { status: 500 });
  }

  return NextResponse.json({ item });
}
