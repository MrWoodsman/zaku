import { useCallback, useState } from "react";
import type { TaskView } from "@shared/types";
import type { MessageKey } from "@/i18n";

export const FILTER_TYPES: readonly TaskView[] = ["all", "personal", "shared"];

export const FILTER_LABEL_KEYS: Record<TaskView, MessageKey> = {
  all: "tasks.view.all",
  personal: "tasks.view.personal",
  shared: "tasks.view.shared",
};

const STORAGE_KEY = "tasks-view-filter";

// Owns the selected tasks view and remembers it in localStorage.
// The screen reads `filter` to narrow the list (later: to build the backend query).
export function useTaskFilter(storageKey = STORAGE_KEY) {
  const [filter, setFilterState] = useState<TaskView>(() => {
    const saved = localStorage.getItem(storageKey);
    return FILTER_TYPES.find((type) => type === saved) ?? "all";
  });

  const setFilter = useCallback(
    (next: TaskView) => {
      setFilterState(next);
      localStorage.setItem(storageKey, next);
    },
    [storageKey],
  );

  return [filter, setFilter] as const;
}
