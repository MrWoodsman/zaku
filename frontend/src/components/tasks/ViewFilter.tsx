import { useState } from "react";
import { LayoutGrid, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

type FilterType = "all" | "personal" | "shared";

export function ViewFilter() {
  const [active, setActive] = useState<FilterType>("all");

  const items = [
    { id: "all", icon: LayoutGrid, label: "Wszystkie" },
    { id: "personal", icon: User, label: "Osobiste" },
    { id: "shared", icon: Users, label: "Wspólne" },
  ] as const;

  return (
    // Kontener: zaokrąglony, lekko ciemniejszy/jaśniejszy od tła, z wewnętrznym paddingiem p-1
    <div className="inline-flex items-center gap-1 rounded-xl bg-card p-1">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item.id)}
            aria-label={item.label}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
              isActive
                ? "bg-highlight text-background shadow-xs" // Aktywny kafelek (Twój pomarańczowy lub jasny jak na refce)
                : "text-foreground/40 hover:text-background", // Nieaktywne ikony (przygaszone)
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
