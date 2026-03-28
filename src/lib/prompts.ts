import type { PantryItem, UserPreferences } from "@/types";

export function buildMealPrompt(
  pantryItems: PantryItem[],
  preferences: UserPreferences | null,
  additionalContext?: string
): string {
  const onHandItems = pantryItems.filter((i) => i.onHand).map((i) => i.name);
  const shoppingItems = pantryItems.filter((i) => !i.onHand).map((i) => i.name);

  const allergiesText =
    preferences?.allergies?.length
      ? `ALLERGIES (NEVER include these): ${preferences.allergies.join(", ")}`
      : "";

  const dietaryText =
    preferences?.dietaryPreferences?.length
      ? `Dietary preferences: ${preferences.dietaryPreferences.join(", ")}`
      : "";

  const dislikesText =
    preferences?.dislikes?.length
      ? `Dislikes (avoid these): ${preferences.dislikes.join(", ")}`
      : "";

  return `You are a creative home cook assistant. Generate 3 distinct meal ideas based on the user's pantry.

PANTRY (ingredients on hand):
${onHandItems.length > 0 ? onHandItems.join(", ") : "Not specified"}

${shoppingItems.length > 0 ? `AVAILABLE TO PURCHASE:\n${shoppingItems.join(", ")}\n` : ""}
${allergiesText}
${dietaryText}
${dislikesText}
${additionalContext ? `Additional context: ${additionalContext}` : ""}

For each meal, respond with ONLY valid JSON in this exact format (no markdown, no extra text):
{
  "meals": [
    {
      "name": "Meal Name",
      "description": "One sentence description",
      "prepTime": "15 min",
      "cookTime": "20 min",
      "servings": 2,
      "ingredients": [
        { "name": "ingredient name", "amount": "1 cup", "onHand": true }
      ],
      "instructions": [
        "Step 1: Do this",
        "Step 2: Do that"
      ],
      "tags": ["quick", "healthy"]
    }
  ]
}

Mark each ingredient "onHand": true if it's in the pantry list, false if it needs to be purchased.
Make meals practical, delicious, and achievable for a home cook.`;
}
