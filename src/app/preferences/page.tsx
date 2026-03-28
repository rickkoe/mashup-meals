"use client";

import { useState, useEffect } from "react";
import { Save, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALLERGY_LABELS,
  DIETARY_PREFERENCE_LABELS,
  type Allergy,
  type DietaryPreference,
  type UserPreferences,
} from "@/types";

export default function PreferencesPage() {
  const [prefs, setPrefs] = useState<UserPreferences>({
    userId: "",
    allergies: [],
    dietaryPreferences: [],
    dislikes: [],
    updatedAt: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dislikeInput, setDislikeInput] = useState("");

  useEffect(() => {
    fetch("/api/preferences")
      .then((r) => r.json())
      .then((d) => {
        if (d.preferences) setPrefs(d.preferences);
        setLoading(false);
      });
  }, []);

  function toggleAllergy(allergy: Allergy) {
    setPrefs((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(allergy)
        ? prev.allergies.filter((a) => a !== allergy)
        : [...prev.allergies, allergy],
    }));
  }

  function toggleDiet(diet: DietaryPreference) {
    setPrefs((prev) => ({
      ...prev,
      dietaryPreferences: prev.dietaryPreferences.includes(diet)
        ? prev.dietaryPreferences.filter((d) => d !== diet)
        : [...prev.dietaryPreferences, diet],
    }));
  }

  function addDislike() {
    const val = dislikeInput.trim();
    if (!val || prefs.dislikes.includes(val)) {
      setDislikeInput("");
      return;
    }
    setPrefs((prev) => ({ ...prev, dislikes: [...prev.dislikes, val] }));
    setDislikeInput("");
  }

  function removeDislike(item: string) {
    setPrefs((prev) => ({ ...prev, dislikes: prev.dislikes.filter((d) => d !== item) }));
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allergies: prefs.allergies,
        dietaryPreferences: prefs.dietaryPreferences,
        dislikes: prefs.dislikes,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-card animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Preferences</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Help us generate meals you&apos;ll love
        </p>
      </div>

      {/* Allergies */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <h2 className="font-semibold">Allergies</h2>
        <p className="text-xs text-muted-foreground">
          These ingredients will never appear in generated meals
        </p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ALLERGY_LABELS) as Allergy[]).map((allergy) => (
            <button
              key={allergy}
              onClick={() => toggleAllergy(allergy)}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                prefs.allergies.includes(allergy)
                  ? "bg-destructive/20 text-destructive border border-destructive/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {ALLERGY_LABELS[allergy]}
            </button>
          ))}
        </div>
      </div>

      {/* Dietary preferences */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <h2 className="font-semibold">Dietary Preferences</h2>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(DIETARY_PREFERENCE_LABELS) as DietaryPreference[]).map((diet) => (
            <button
              key={diet}
              onClick={() => toggleDiet(diet)}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                prefs.dietaryPreferences.includes(diet)
                  ? "bg-accent/20 text-accent border border-accent/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {DIETARY_PREFERENCE_LABELS[diet]}
            </button>
          ))}
        </div>
      </div>

      {/* Dislikes */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <h2 className="font-semibold">Food Dislikes</h2>
        <p className="text-xs text-muted-foreground">
          Specific ingredients you&apos;d rather avoid
        </p>
        <div className="flex gap-2">
          <input
            value={dislikeInput}
            onChange={(e) => setDislikeInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addDislike()}
            placeholder="e.g. cilantro, mushrooms..."
            className="flex-1 px-3 py-2 rounded-lg bg-input border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={addDislike}
            disabled={!dislikeInput.trim()}
            className="px-3 py-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {prefs.dislikes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {prefs.dislikes.map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-sm"
              >
                {item}
                <button
                  onClick={() => removeDislike(item)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <button
        onClick={save}
        disabled={saving}
        className={cn(
          "w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors",
          saved
            ? "bg-accent/20 text-accent"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        <Save className="w-4 h-4" />
        {saved ? "Saved!" : saving ? "Saving..." : "Save Preferences"}
      </button>
    </div>
  );
}
