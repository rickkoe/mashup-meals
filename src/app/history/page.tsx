"use client";

import { useState, useEffect } from "react";
import { Heart, Trash2, Clock, Users, ChevronDown, ChevronUp, Check, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SavedMeal } from "@/types";

export default function HistoryPage() {
  const [meals, setMeals] = useState<SavedMeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "favorites">("all");

  useEffect(() => {
    fetch("/api/meals")
      .then((r) => r.json())
      .then((d) => {
        setMeals(d.meals ?? []);
        setLoading(false);
      });
  }, []);

  async function toggleFavorite(meal: SavedMeal) {
    await fetch(`/api/meals/${meal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !meal.isFavorite }),
    });
    setMeals((prev) =>
      prev.map((m) =>
        m.id === meal.id ? { ...m, isFavorite: !m.isFavorite } : m
      )
    );
  }

  async function deleteMeal(id: string) {
    await fetch(`/api/meals/${id}`, { method: "DELETE" });
    setMeals((prev) => prev.filter((m) => m.id !== id));
  }

  const filtered = filter === "favorites" ? meals.filter((m) => m.isFavorite) : meals;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Saved Meals</h1>
        <div className="flex gap-2">
          {(["all", "favorites"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "all" ? "All" : "Favorites"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-card animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg mb-1">
            {filter === "favorites" ? "No favorites yet" : "No saved meals yet"}
          </p>
          <p className="text-sm">Generate some meals to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((meal) => (
            <div key={meal.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-start gap-3 p-4">
                <button
                  onClick={() =>
                    setExpandedMeal(expandedMeal === meal.id ? null : meal.id)
                  }
                  className="flex-1 text-left"
                >
                  <h3 className="font-semibold">{meal.name}</h3>
                  {meal.description && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {meal.description}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {meal.prepTime} prep · {meal.cookTime} cook
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="w-3 h-3" />
                      {meal.servings}
                    </span>
                  </div>
                </button>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => toggleFavorite(meal)}
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <Heart
                      className={cn(
                        "w-4 h-4",
                        meal.isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"
                      )}
                    />
                  </button>
                  <button
                    onClick={() =>
                      setExpandedMeal(expandedMeal === meal.id ? null : meal.id)
                    }
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    {expandedMeal === meal.id ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteMeal(meal.id)}
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              </div>

              {expandedMeal === meal.id && (
                <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Ingredients</h4>
                    <div className="space-y-1.5">
                      {meal.ingredients.map((ing, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          {ing.onHand ? (
                            <Check className="w-4 h-4 text-accent flex-shrink-0" />
                          ) : (
                            <ShoppingCart className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          )}
                          <span className={cn(!ing.onHand && "text-muted-foreground")}>
                            {ing.amount} {ing.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Instructions</h4>
                    <ol className="space-y-2">
                      {meal.instructions.map((step, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-medium">
                            {i + 1}
                          </span>
                          <span className="text-muted-foreground">{step.replace(/^Step \d+:\s*/i, "")}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {meal.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {meal.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded-full bg-secondary text-xs text-muted-foreground">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
