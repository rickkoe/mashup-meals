import { createClient } from "./server";
import type { UserPreferences, Allergy, DietaryPreference } from "@/types";
import type { Database } from "@/types/database";

type PrefsRow = Database["public"]["Tables"]["user_preferences"]["Row"];

function rowToPrefs(row: PrefsRow): UserPreferences {
  return {
    userId: row.user_id,
    allergies: (row.allergies as Allergy[]) ?? [],
    dietaryPreferences: (row.dietary_preferences as DietaryPreference[]) ?? [],
    dislikes: (row.dislikes as string[]) ?? [],
    updatedAt: row.updated_at,
  };
}

export async function getUserPreferences(): Promise<UserPreferences | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (!data) return null;
  return rowToPrefs(data);
}

export async function upsertUserPreferences(
  prefs: Partial<Pick<UserPreferences, "allergies" | "dietaryPreferences" | "dislikes">>
): Promise<UserPreferences | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("user_preferences")
    .upsert({
      user_id: user.id,
      allergies: prefs.allergies ?? [],
      dietary_preferences: prefs.dietaryPreferences ?? [],
      dislikes: prefs.dislikes ?? [],
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) return null;
  return rowToPrefs(data);
}
