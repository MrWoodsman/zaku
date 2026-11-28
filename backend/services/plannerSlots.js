// Meals of the day a planner person can see. Shared by the planner and members routes.

// In the order they happen during the day
const SLOTS = ["breakfast", "second_breakfast", "lunch", "snack", "dinner"];
// What a person sees until they pick their own
const DEFAULT_SLOTS = ["breakfast", "lunch", "dinner"];

// Slots come back always sorted by the time of day and never empty
const parseSlots = (stored) => {
  const slots = SLOTS.filter((slot) => (stored || "").split(",").includes(slot));
  return slots.length > 0 ? slots : DEFAULT_SLOTS;
};

module.exports = { SLOTS, DEFAULT_SLOTS, parseSlots };
