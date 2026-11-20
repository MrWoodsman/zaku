import type { MealSlot } from "@shared/types";

// Tweak the home screen here

// How many deposit vouchers the card lists (soonest expiry first); the rest is a "+N more" away
export const DASHBOARD_MAX_DEPOSITS = 2;

// A voucher with this many days left or fewer gets the loud "about to expire" pill
// (0 = only the ones expiring today, 1 = today and tomorrow)
export const DASHBOARD_URGENT_DAYS = 1;

// From this hour on (0-24) a meal counts as over: today's meals card folds it to one line,
// and it opens with a tap. 24 = never folded (the last meal of the day).
export const DASHBOARD_MEAL_ENDS_AT: Record<MealSlot, number> = {
  breakfast: 10,
  second_breakfast: 12,
  lunch: 16,
  snack: 18,
  dinner: 24,
};

// How many shopping lists are listed; the rest are one tap away on "Wszystkie"
export const DASHBOARD_MAX_LISTS = 3;
