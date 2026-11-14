import type { MealSlot } from "@shared/types";
import type { MessageKey } from "@/i18n";

// Every meal of the day a person can turn on, in the order they happen
export const MEAL_SLOTS: { slot: MealSlot; labelKey: MessageKey }[] = [
  { slot: "breakfast", labelKey: "planner.slots.breakfast" },
  { slot: "second_breakfast", labelKey: "planner.slots.second_breakfast" },
  { slot: "lunch", labelKey: "planner.slots.lunch" },
  { slot: "snack", labelKey: "planner.slots.snack" },
  { slot: "dinner", labelKey: "planner.slots.dinner" },
];

// What a person sees until they pick their own (same as on the backend)
export const DEFAULT_SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];

// Colors a person can pick. All mid-tone, so white text reads on every one of them.
export const PERSON_COLORS = [
  "#f97316", // orange
  "#ef4444", // red
  "#ec4899", // pink
  "#8b5cf6", // purple
  "#3b82f6", // blue
  "#14b8a6", // teal
  "#22c55e", // green
  "#ca8a04", // gold
] as const;

// Shown when "everyone" is selected, or for a meal that isn't assigned to anyone
export const SHARED_COLOR = "#a3a3a3";
