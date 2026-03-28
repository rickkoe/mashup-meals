"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Search,
  ShoppingCart,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COMMON_INGREDIENTS,
  PANTRY_CATEGORIES,
  type PantryItem,
  type PantryItemCategory,
} from "@/types";

export default function PantryPage() {
  const router = useRouter();
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [freeTextInput, setFreeTextInput] = useState("");
  const [addingFreeText, setAddingFreeText] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "on_hand" | "shopping">("all");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const fetchItems = useCallback(async () => {
    const res = await fetch("/api/pantry");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  async function addItem(name: string, category: PantryItemCategory, onHand: boolean = true) {
    const res = await fetch("/api/pantry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category, onHand }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => [data.item, ...prev]);
    }
  }

  async function toggleItem(item: PantryItem) {
    const res = await fetch(`/api/pantry/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ onHand: !item.onHand }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, onHand: !i.onHand } : i))
      );
    }
  }

  async function deleteItem(id: string) {
    await fetch(`/api/pantry/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleFreeTextAdd() {
    if (!freeTextInput.trim()) return;
    setAddingFreeText(true);
    const names = freeTextInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const name of names) {
      const match = COMMON_INGREDIENTS.find(
        (i) => i.name.toLowerCase() === name.toLowerCase()
      );
      await addItem(name, match?.category ?? "other");
    }
    setFreeTextInput("");
    setAddingFreeText(false);
  }

  const filteredCommon = COMMON_INGREDIENTS.filter(
    (i) =>
      searchQuery === "" ||
      i.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).filter((i) => !items.some((existing) => existing.name.toLowerCase() === i.name.toLowerCase()));

  const filteredItems = items.filter((item) => {
    if (activeFilter === "on_hand") return item.onHand;
    if (activeFilter === "shopping") return !item.onHand;
    return true;
  });

  const onHandCount = items.filter((i) => i.onHand).length;
  const shoppingCount = items.filter((i) => !i.onHand).length;

  const grouped = filteredItems.reduce<Record<string, PantryItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Pantry</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {onHandCount} on hand · {shoppingCount} to buy
          </p>
        </div>
        <button
          onClick={() => router.push("/generate")}
          disabled={onHandCount === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Sparkles className="w-4 h-4" />
          Generate
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(["all", "on_hand", "shopping"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
              activeFilter === f
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {f === "all" ? "All" : f === "on_hand" ? "On Hand" : "Shopping List"}
          </button>
        ))}
      </div>

      {/* Free-text input */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <p className="text-sm font-medium">Add by typing</p>
        <div className="flex gap-2">
          <input
            value={freeTextInput}
            onChange={(e) => setFreeTextInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleFreeTextAdd()}
            placeholder="chicken, rice, broccoli..."
            className="flex-1 px-3 py-2 rounded-lg bg-input border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={handleFreeTextAdd}
            disabled={addingFreeText || !freeTextInput.trim()}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {addingFreeText ? "Adding..." : "Add"}
          </button>
        </div>
      </div>

      {/* Common ingredients search */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ingredients to add..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-input border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {(searchQuery || filteredCommon.length > 0) && (
          <div className="flex flex-wrap gap-2">
            {filteredCommon.slice(0, 20).map((ingredient) => (
              <button
                key={ingredient.name}
                onClick={() => addItem(ingredient.name, ingredient.category)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 text-sm transition-colors"
              >
                <Plus className="w-3 h-3" />
                {ingredient.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pantry items list */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-card animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg mb-1">
            {items.length === 0 ? "Your pantry is empty" : "No items match this filter"}
          </p>
          <p className="text-sm">Add ingredients above to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([category, categoryItems]) => {
            const isExpanded = expandedCategories.has(category);
            return (
              <div key={category} className="bg-card border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() =>
                    setExpandedCategories((prev) => {
                      const next = new Set(prev);
                      if (isExpanded) next.delete(category);
                      else next.add(category);
                      return next;
                    })
                  }
                  className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-secondary/50 transition-colors"
                >
                  <span className="font-medium text-sm">
                    {PANTRY_CATEGORIES[category as PantryItemCategory] ?? category}
                    <span className="ml-2 text-muted-foreground font-normal">
                      ({categoryItems.length})
                    </span>
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="divide-y divide-border">
                    {categoryItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <button
                          onClick={() => toggleItem(item)}
                          className={cn(
                            "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                            item.onHand
                              ? "bg-accent border-accent text-accent-foreground"
                              : "border-border bg-transparent"
                          )}
                        >
                          {item.onHand ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
                          )}
                        </button>
                        <span className="flex-1 text-sm">{item.name}</span>
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
