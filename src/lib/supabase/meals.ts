import { createClient } from "./server";
import type { SavedMeal } from "@/types";
import type { Database } from "@/types/database";

type MealRow = Database["public"]["Tables"]["saved_meals"]["Row"];

function rowToMeal(row: MealRow): SavedMeal {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? "",
    prepTime: row.prep_time ?? "",
    cookTime: row.cook_time ?? "",
    servings: row.servings ?? 2,
    ingredients: (row.ingredients as unknown as SavedMeal["ingredients"]) ?? [],
    instructions: (row.instructions as unknown as string[]) ?? [],
    tags: (row.tags as unknown as string[]) ?? [],
    isFavorite: row.is_favorite,
    createdAt: row.created_at,
  };
}

export async function getSavedMeals(): Promise<SavedMeal[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("saved_meals")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!data) return [];
  return data.map(rowToMeal);
}

export async function saveMeal(meal: Omit<SavedMeal, "id" | "userId" | "createdAt" | "isFavorite">): Promise<SavedMeal | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("saved_meals")
    .insert({
      user_id: user.id,
      name: meal.name,
      description: meal.description,
      prep_time: meal.prepTime,
      cook_time: meal.cookTime,
      servings: meal.servings,
      ingredients: meal.ingredients,
      instructions: meal.instructions,
      tags: meal.tags,
      is_favorite: false,
    })
    .select()
    .single();

  if (error || !data) return null;
  return rowToMeal(data);
}

export async function toggleFavorite(id: string, isFavorite: boolean): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("saved_meals")
    .update({ is_favorite: isFavorite })
    .eq("id", id);
  return !error;
}

export async function deleteSavedMeal(id: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.from("saved_meals").delete().eq("id", id);
  return !error;
}
