import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { getPantryItems } from "@/lib/supabase/pantry";
import { getUserPreferences } from "@/lib/supabase/preferences";
import { buildMealPrompt } from "@/lib/prompts";
import type { GeneratedMeal } from "@/types";

const FALLBACK_MEALS: GeneratedMeal[] = [
  {
    name: "Classic Scrambled Eggs",
    description: "Fluffy, creamy scrambled eggs — a timeless staple.",
    prepTime: "2 min",
    cookTime: "5 min",
    servings: 1,
    ingredients: [
      { name: "eggs", amount: "3", onHand: true },
      { name: "butter", amount: "1 tbsp", onHand: true },
      { name: "salt", amount: "pinch", onHand: true },
      { name: "black pepper", amount: "pinch", onHand: true },
    ],
    instructions: [
      "Crack eggs into a bowl and whisk with salt and pepper.",
      "Melt butter in a non-stick pan over medium-low heat.",
      "Add eggs and stir gently until just set. Remove from heat.",
    ],
    tags: ["quick", "breakfast", "vegetarian"],
  },
  {
    name: "Pasta Aglio e Olio",
    description: "Simple Italian pasta with garlic, olive oil, and chili.",
    prepTime: "5 min",
    cookTime: "15 min",
    servings: 2,
    ingredients: [
      { name: "pasta", amount: "200g", onHand: true },
      { name: "garlic", amount: "4 cloves", onHand: true },
      { name: "olive oil", amount: "4 tbsp", onHand: true },
      { name: "chili flakes", amount: "1/2 tsp", onHand: false },
      { name: "parsley", amount: "handful", onHand: false },
    ],
    instructions: [
      "Cook pasta in salted boiling water until al dente.",
      "Slice garlic thin and fry in olive oil until golden.",
      "Toss pasta with garlic oil, chili, and parsley. Serve immediately.",
    ],
    tags: ["quick", "vegetarian", "italian"],
  },
  {
    name: "Rice Bowl with Soy Sauce",
    description: "Simple fried rice bowl with whatever protein you have.",
    prepTime: "5 min",
    cookTime: "15 min",
    servings: 2,
    ingredients: [
      { name: "rice", amount: "1 cup", onHand: true },
      { name: "soy sauce", amount: "2 tbsp", onHand: true },
      { name: "garlic", amount: "2 cloves", onHand: true },
      { name: "eggs", amount: "2", onHand: true },
    ],
    instructions: [
      "Cook rice according to package directions.",
      "Fry garlic in oil. Add rice and stir-fry for 3 minutes.",
      "Push rice to the side, scramble eggs in the same pan. Mix together.",
      "Season with soy sauce and serve.",
    ],
    tags: ["quick", "easy", "filling"],
  },
];

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { context } = body as { context?: string };

    const CLAUDE_MODEL = process.env.CLAUDE_MODEL ?? "claude-haiku-4-5-20251001";
    const apiKey = process.env.CLAUDE_API_KEY;

    // If no API key, return fallback meals
    if (!apiKey || apiKey === "your-claude-api-key") {
      return NextResponse.json({ meals: FALLBACK_MEALS });
    }

    const [pantryItems, preferences] = await Promise.all([
      getPantryItems(),
      getUserPreferences(),
    ]);

    const prompt = buildMealPrompt(pantryItems, preferences, context);

    const anthropic = new Anthropic({ apiKey });

    const message = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const textContent = message.content.find((c) => c.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text response from Claude");
    }

    // Parse JSON — strip any markdown code fences if present
    let jsonText = textContent.text.trim();
    const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) jsonText = fenceMatch[1].trim();

    const parsed = JSON.parse(jsonText) as { meals: GeneratedMeal[] };

    if (!parsed.meals || !Array.isArray(parsed.meals)) {
      throw new Error("Invalid response format from Claude");
    }

    return NextResponse.json({ meals: parsed.meals });
  } catch (error) {
    console.error("Generate meals error:", error);
    // Return fallback on error
    return NextResponse.json({ meals: FALLBACK_MEALS });
  }
}
