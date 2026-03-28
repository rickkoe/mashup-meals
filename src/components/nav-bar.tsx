"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBasket, Sparkles, BookMarked, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: ShoppingBasket, label: "Pantry" },
  { href: "/generate", icon: Sparkles, label: "Generate" },
  { href: "/history", icon: BookMarked, label: "Saved" },
  { href: "/preferences", icon: Settings2, label: "Preferences" },
];

export function NavBar() {
  const pathname = usePathname();

  if (pathname.startsWith("/auth")) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm">
      <div className="max-w-2xl mx-auto flex items-center justify-around px-4 py-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
