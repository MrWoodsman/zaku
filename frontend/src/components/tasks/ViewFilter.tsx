import { useState, useEffect } from "react";
import { LayoutGrid, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterType = "all" | "personal" | "shared";

const FILTER_LABELS: Record<FilterType, string> = {
  all: "Wszystkie",
  personal: "Osobiste",
  shared: "Wspólne",
};

interface ViewFilterProps {
  storageKey?: string;
  onValueChange?: (value: FilterType, label: string) => void;
}

export function ViewFilter({
  storageKey = "tasks-view-filter",
  onValueChange,
}: ViewFilterProps) {
  const [active, setActive] = useState<FilterType>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved === "all" || saved === "personal" || saved === "shared") {
      return saved;
    }
    return "all";
  });

  // Synchronizujemy z rodzicem przy starcie oraz przy każdej zmianie
  useEffect(() => {
    onValueChange?.(active, FILTER_LABELS[active]);
  }, [active, onValueChange]);

  const changeSelected = (id: FilterType) => {
    setActive(id);
    localStorage.setItem(storageKey, id);
  };

  const items = [
    { id: "all", icon: LayoutGrid, label: FILTER_LABELS.all },
    { id: "personal", icon: User, label: FILTER_LABELS.personal },
    { id: "shared", icon: Users, label: FILTER_LABELS.shared },
  ] as const;

  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-card p-1">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => changeSelected(item.id)}
            aria-label={item.label}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
              isActive
                ? "bg-highlight text-background shadow-xs"
                : "text-foreground/40 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
