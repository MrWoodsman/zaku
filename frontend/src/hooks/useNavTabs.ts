import { useState } from "react";
import {
  DEFAULT_PINNED_TABS,
  MAX_PINNED_TABS,
  NAV_TABS,
  type NavTab,
  type NavTabId,
} from "@/config/navTabs";

const STORAGE_KEY = "pinnedNavTabs";

const isTabId = (value: unknown): value is NavTabId => NAV_TABS.some((tab) => tab.id === value);

const readStored = (): NavTabId[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!Array.isArray(parsed)) return DEFAULT_PINNED_TABS;

    // Unknown ids (a tab that was renamed / removed) and repeats are dropped; never more than fits
    const ids = [...new Set(parsed.filter(isTabId))].slice(0, MAX_PINNED_TABS);
    return ids.length > 0 ? ids : DEFAULT_PINNED_TABS;
  } catch {
    return DEFAULT_PINNED_TABS;
  }
};

const tabById = (id: NavTabId) => NAV_TABS.find((tab) => tab.id === id) as NavTab;

// Which tabs this device keeps on the bottom bar, and in what order; the rest live under "More".
// Per device, like the other display preferences (there are no accounts).
export function useNavTabs() {
  const [pinned, setPinned] = useState<NavTabId[]>(readStored);

  const update = (compute: (current: NavTabId[]) => NavTabId[]) => {
    setPinned((current) => {
      const next = compute(current);
      if (next === current) return current;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggle = (id: NavTabId) =>
    update((current) => {
      if (current.includes(id)) {
        // The bar keeps at least one tab
        return current.length === 1 ? current : current.filter((tabId) => tabId !== id);
      }
      // A newly pinned tab goes to the end of the bar
      return current.length >= MAX_PINNED_TABS ? current : [...current, id];
    });

  // Keyboard alternative to dragging: swap with the neighbour (-1 = towards the left of the bar)
  const move = (id: NavTabId, direction: -1 | 1) =>
    update((current) => {
      const from = current.indexOf(id);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= current.length) return current;

      const next = [...current];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });

  // Drag and drop hands over the whole new order
  const reorder = (ids: NavTabId[]) =>
    update((current) =>
      ids.length === current.length && ids.every((id) => current.includes(id)) ? ids : current,
    );

  // Bar order is the saved order; "More" keeps the natural order of the tabs
  const pinnedTabs = pinned.map(tabById);
  const moreTabs = NAV_TABS.filter((tab) => !pinned.includes(tab.id));

  return { pinnedTabs, moreTabs, toggle, move, reorder, canPinMore: pinned.length < MAX_PINNED_TABS };
}
