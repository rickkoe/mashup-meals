import { createClient } from "./server";
import type { PantryItem, PantryItemCategory } from "@/types";
import type { Database } from "@/types/database";

type PantryRow = Database["public"]["Tables"]["pantry_items"]["Row"];

function rowToItem(row: PantryRow): PantryItem {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    category: row.category as PantryItemCategory,
    onHand: row.on_hand,
    createdAt: row.created_at,
  };
}

export async function getPantryItems(): Promise<PantryItem[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("pantry_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map(rowToItem);
}

export async function addPantryItem(
  name: string,
  category: PantryItemCategory,
  onHand: boolean = true
): Promise<PantryItem | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("pantry_items")
    .insert({ user_id: user.id, name, category, on_hand: onHand })
    .select()
    .single();

  if (error || !data) return null;
  return rowToItem(data);
}

export async function updatePantryItem(
  id: string,
  updates: Partial<{ name: string; category: PantryItemCategory; onHand: boolean }>
): Promise<PantryItem | null> {
  const supabase = await createClient();

  const dbUpdates: Record<string, unknown> = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.onHand !== undefined) dbUpdates.on_hand = updates.onHand;

  const { data, error } = await supabase
    .from("pantry_items")
    .update(dbUpdates)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) return null;
  return rowToItem(data);
}

export async function deletePantryItem(id: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.from("pantry_items").delete().eq("id", id);
  return !error;
}
