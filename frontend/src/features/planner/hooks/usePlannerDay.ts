import { DEFAULT_SLOTS, MEAL_SLOTS } from "@/features/planner/plannerConfig";
import { usePlannerMealsQuery, usePlannerPeopleQuery } from "@/features/planner/hooks/usePlanner";
import { usePlannerPersonId } from "@/features/planner/hooks/usePlannerPerson";

// Everything a screen needs to show one day of the plan: the people, who is selected on this
// device, that day's meals (filtered to that person) and which meals of the day to list.
// Shared by the planner and the dashboard so both always show the same thing.
export function usePlannerDay(dateKey: string) {
  const { personId, setPersonId } = usePlannerPersonId();
  const { data: people = [] } = usePlannerPeopleQuery();
  const dayQuery = usePlannerMealsQuery(dateKey, dateKey);

  // A stored person can be gone (deleted on another phone) -> fall back to everyone
  const person = people.find((p) => p.id === personId) ?? null;

  // One person selected: their meals plus the shared ones. Everyone: all of it.
  const dayMeals = (dayQuery.data ?? []).filter(
    (meal) =>
      meal.date === dateKey && (!person || meal.person_id === null || meal.person_id === person.id),
  );

  // Meals the person turned on; everyone sees what anybody turned on. A meal that holds
  // something is shown even if it's turned off, so nothing planned ever disappears.
  const chosenSlots = person
    ? person.slots
    : people.length > 0
      ? people.flatMap((p) => p.slots)
      : DEFAULT_SLOTS;
  const visibleSlots = MEAL_SLOTS.filter(
    ({ slot }) => chosenSlots.includes(slot) || dayMeals.some((meal) => meal.slot === slot),
  );

  return { people, person, setPersonId, dayQuery, dayMeals, visibleSlots };
}
