export type DietaryPreference =
  | "vegetarian"
  | "vegan"
  | "keto"
  | "paleo"
  | "halal"
  | "kosher"
  | "low-carb"
  | "low-fat";

export type Allergy =
  | "nuts"
  | "peanuts"
  | "dairy"
  | "gluten"
  | "shellfish"
  | "fish"
  | "eggs"
  | "soy"
  | "sesame";

export type PantryItemCategory =
  | "produce"
  | "protein"
  | "dairy"
  | "grains"
  | "canned"
  | "condiments"
  | "spices"
  | "frozen"
  | "other";

export interface PantryItem {
  id: string;
  userId: string;
  name: string;
  category: PantryItemCategory;
  onHand: boolean;
  createdAt: string;
}

export interface UserPreferences {
  userId: string;
  allergies: Allergy[];
  dietaryPreferences: DietaryPreference[];
  dislikes: string[];
  updatedAt: string;
}

export interface MealIngredient {
  name: string;
  amount: string;
  onHand: boolean;
}

export interface GeneratedMeal {
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: MealIngredient[];
  instructions: string[];
  tags: string[];
}

export interface SavedMeal {
  id: string;
  userId: string;
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: MealIngredient[];
  instructions: string[];
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
}

export const DIETARY_PREFERENCE_LABELS: Record<DietaryPreference, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  keto: "Keto",
  paleo: "Paleo",
  halal: "Halal",
  kosher: "Kosher",
  "low-carb": "Low Carb",
  "low-fat": "Low Fat",
};

export const ALLERGY_LABELS: Record<Allergy, string> = {
  nuts: "Tree Nuts",
  peanuts: "Peanuts",
  dairy: "Dairy",
  gluten: "Gluten",
  shellfish: "Shellfish",
  fish: "Fish",
  eggs: "Eggs",
  soy: "Soy",
  sesame: "Sesame",
};

export const PANTRY_CATEGORIES: Record<PantryItemCategory, string> = {
  produce: "Produce",
  protein: "Protein",
  dairy: "Dairy",
  grains: "Grains & Pasta",
  canned: "Canned Goods",
  condiments: "Condiments & Sauces",
  spices: "Spices & Herbs",
  frozen: "Frozen",
  other: "Other",
};

export const COMMON_INGREDIENTS: { name: string; category: PantryItemCategory }[] = [
  { name: "Chicken breast", category: "protein" },
  { name: "Ground beef", category: "protein" },
  { name: "Salmon", category: "protein" },
  { name: "Eggs", category: "protein" },
  { name: "Tofu", category: "protein" },
  { name: "Bacon", category: "protein" },
  { name: "Shrimp", category: "protein" },
  { name: "Canned tuna", category: "canned" },
  { name: "Canned chickpeas", category: "canned" },
  { name: "Canned tomatoes", category: "canned" },
  { name: "Canned black beans", category: "canned" },
  { name: "Garlic", category: "produce" },
  { name: "Onion", category: "produce" },
  { name: "Tomatoes", category: "produce" },
  { name: "Spinach", category: "produce" },
  { name: "Broccoli", category: "produce" },
  { name: "Bell peppers", category: "produce" },
  { name: "Carrots", category: "produce" },
  { name: "Zucchini", category: "produce" },
  { name: "Potatoes", category: "produce" },
  { name: "Sweet potatoes", category: "produce" },
  { name: "Lemon", category: "produce" },
  { name: "Avocado", category: "produce" },
  { name: "Rice", category: "grains" },
  { name: "Pasta", category: "grains" },
  { name: "Quinoa", category: "grains" },
  { name: "Bread", category: "grains" },
  { name: "Flour", category: "grains" },
  { name: "Oats", category: "grains" },
  { name: "Milk", category: "dairy" },
  { name: "Butter", category: "dairy" },
  { name: "Cheddar cheese", category: "dairy" },
  { name: "Parmesan cheese", category: "dairy" },
  { name: "Greek yogurt", category: "dairy" },
  { name: "Heavy cream", category: "dairy" },
  { name: "Olive oil", category: "condiments" },
  { name: "Soy sauce", category: "condiments" },
  { name: "Hot sauce", category: "condiments" },
  { name: "Mustard", category: "condiments" },
  { name: "Mayonnaise", category: "condiments" },
  { name: "Ketchup", category: "condiments" },
  { name: "Tomato paste", category: "condiments" },
  { name: "Chicken broth", category: "canned" },
  { name: "Salt", category: "spices" },
  { name: "Black pepper", category: "spices" },
  { name: "Garlic powder", category: "spices" },
  { name: "Cumin", category: "spices" },
  { name: "Paprika", category: "spices" },
  { name: "Italian seasoning", category: "spices" },
  { name: "Chili powder", category: "spices" },
  { name: "Frozen peas", category: "frozen" },
  { name: "Frozen corn", category: "frozen" },
];
