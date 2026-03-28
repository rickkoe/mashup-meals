import { NextResponse } from "next/server";
import { getSavedMeals, saveMeal } from "@/lib/supabase/meals";
import type { GeneratedMeal } from "@/types";

export async function GET() {
  const meals = await getSavedMeals();
  return NextResponse.json({ meals });
}

export async function POST(request: Request) {
  const body = await request.json() as GeneratedMeal;

  const saved = await saveMeal({
    name: body.name,
    description: body.description,
    prepTime: body.prepTime,
    cookTime: body.cookTime,
    servings: body.servings,
    ingredients: body.ingredients,
    instructions: body.instructions,
    tags: body.tags,
  });

  if (!saved) {
    return NextResponse.json({ error: "Failed to save meal" }, { status: 500 });
  }

  return NextResponse.json({ meal: saved });
}
