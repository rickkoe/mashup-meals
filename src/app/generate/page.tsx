"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ChevronDown, ChevronUp, Clock, Users, ShoppingCart, Check, Bookmark, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GeneratedMeal, PantryItem } from "@/types";

export default function GeneratePage() {
  const router = useRouter();
  const [meals, setMeals] = useState<GeneratedMeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState("");
  const [expandedMeal, setExpandedMeal] = useState<number | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [saved, setSaved] = useState<Set<number>>(new Set());
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);

  useEffect(() => {
    fetch("/api/pantry")
      .then((r) => r.json())
      .then((d) => setPantryItems(d.items ?? []));
  }, []);

  const onHandCount = pantryItems.filter((i) => i.onHand).length;

  async function generate() {
    setLoading(true);
    setError(null);
    setMeals([]);
    setSaved(new Set());

    try {
      const res = await fetch("/api/generate-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Generation failed");
      }

      const data = await res.json();
      setMeals(data.meals ?? []);
      setExpandedMeal(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function saveMeal(meal: GeneratedMeal, index: number) {
    setSaving(index);
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meal),
    });
    if (res.ok) {
      setSaved((prev) => new Set([...prev, index]));
    }
    setSaving(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Generate Meals</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {onHandCount} ingredients on hand
        </p>
      </div>

      {onHandCount === 0 && (
        <div className="bg-card border border-border rounded-xl p-4 text-sm text-muted-foreground">
          Add ingredients to your pantry first.{" "}
          <button
            onClick={() => router.push("/")}
            className="text-primary hover:underline"
          >
            Go to pantry →
          </button>
        </div>
      )}

      <div className="space-y-3">
        <label className="text-sm font-medium">
          Any special requests? (optional)
        </label>
        <textarea
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="e.g. something quick, high protein, use up the chicken..."
          rows={2}
          className="w-full px-3 py-2 rounded-xl bg-input border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
        <button
          onClick={generate}
          disabled={loading || onHandCount === 0}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {meals.length > 0 ? "Regenerate" : "Generate Meal Ideas"}
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      {meals.length > 0 && (
        <div className="space-y-3">
          {meals.map((meal, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-xl overflow-hidden"
            >
              <button
                onClick={() =>
                  setExpandedMeal(expandedMeal === index ? null : index)
                }
                className="w-full px-4 py-4 text-left hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold">{meal.name}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {meal.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {meal.prepTime} prep · {meal.cookTime} cook
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {meal.servings} servings
                      </span>
                    </div>
                  </div>
                  {expandedMeal === index ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                  )}
                </div>
              </button>

              {expandedMeal === index && (
                <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                  {/* Ingredients */}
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
                          {!ing.onHand && (
                            <span className="text-xs text-muted-foreground">(need to buy)</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Instructions */}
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

                  {/* Tags */}
                  {meal.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {meal.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-secondary text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Save button */}
                  <button
                    onClick={() => saveMeal(meal, index)}
                    disabled={saving === index || saved.has(index)}
                    className={cn(
                      "w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      saved.has(index)
                        ? "bg-accent/20 text-accent cursor-default"
                        : "bg-secondary hover:bg-secondary/80"
                    )}
                  >
                    {saved.has(index) ? (
                      <>
                        <Check className="w-4 h-4" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        {saving === index ? "Saving..." : "Save Meal"}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
