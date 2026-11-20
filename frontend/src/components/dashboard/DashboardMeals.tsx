import { ChefHatIcon, ChevronDownIcon, PencilLineIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { MealSlot, PlannerMeal, PlannerPerson } from "@shared/types";
import { useLanguage } from "@/components/core/LanguageProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DASHBOARD_MEAL_ENDS_AT } from "@/config/dashboard";
import { MEAL_SLOTS, SHARED_COLOR } from "@/config/planner";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { avatarColors } from "@/utils/avatarColors";

interface DashboardMealsProps {
  meals: PlannerMeal[];
  people: PlannerPerson[];
  // Who is selected; null = everyone
  person: PlannerPerson | null;
}

// Today's meals as one compact card, grouped by the meal of the day (breakfast, lunch...). Each
// dish is a row: its photo, the title and who it's for. A meal that is already over (by the time
// of day, see DASHBOARD_MEAL_ENDS_AT) is folded to one line and opens with a tap, so what's still
// ahead stays in view. A quick look, not the planner: no adding or removing here.
export function DashboardMeals({ meals, people, person }: DashboardMealsProps) {
  const { t } = useLanguage();
  // The hour when the screen opened; decides which meals count as over
  const [hour] = useState(() => new Date().getHours());
  // Meals that are over but the person opened anyway
  const [opened, setOpened] = useState<ReadonlySet<MealSlot>>(() => new Set());

  const groups = MEAL_SLOTS.map(({ slot, labelKey }) => ({
    slot,
    label: t(labelKey),
    meals: meals.filter((meal) => meal.slot === slot),
  })).filter((group) => group.meals.length > 0);

  const toggle = (slot: MealSlot) =>
    setOpened((previous) => {
      const next = new Set(previous);
      if (next.has(slot)) next.delete(slot);
      else next.add(slot);
      return next;
    });

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {groups.map(({ slot, label, meals: slotMeals }) => {
        const isOver = hour >= DASHBOARD_MEAL_ENDS_AT[slot];
        const isOpen = !isOver || opened.has(slot);
        // Folded: the first dish and how many more there are
        const summary = slotMeals[0].title + (slotMeals.length > 1 ? ` +${slotMeals.length - 1}` : "");

        return (
          <li key={slot}>
            {isOver ? (
              <button
                type="button"
                onClick={() => toggle(slot)}
                aria-expanded={isOpen}
                className="flex min-h-11 w-full items-center gap-2 px-3 text-left transition-colors active:bg-muted motion-reduce:transition-none"
              >
                {/* Fixed width, so the folded dishes line up under each other */}
                <span className="w-24 shrink-0 truncate text-xs font-medium text-muted-foreground">
                  {label}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                  {isOpen ? "" : summary}
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform duration-160 ease-snappy motion-reduce:transition-none",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
            ) : (
              <p className="px-3 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">{label}</p>
            )}

            {isOpen && (
              <ul className="divide-y divide-border/60">
                {slotMeals.map((meal) => (
                  <MealRow key={meal.id} meal={meal} people={people} person={person} />
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function MealRow({ meal, people, person }: { meal: PlannerMeal } & Omit<DashboardMealsProps, "meals">) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const owner = people.find((p) => p.id === meal.person_id);
  const isRecipe = Boolean(meal.recipe_id);
  // With one person selected their own dishes need no avatar - every row is theirs or shared
  const showAvatar = !(person && owner);

  return (
    <li>
      <button
        type="button"
        disabled={!isRecipe}
        onClick={() =>
          meal.recipe_id &&
          // Opens the recipe already scaled to the servings this meal was planned for
          navigate(
            `${ROUTES.RECIPES_VIEW(meal.recipe_id)}${meal.servings ? `?servings=${meal.servings}` : ""}`,
          )
        }
        className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left transition-colors enabled:active:bg-muted motion-reduce:transition-none"
      >
        {/* The dish's photo; no photo = the recipe tile, or a dashed pencil for a plain note
            (same as in the planner) */}
        {meal.image_url ? (
          <img src={meal.image_url} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
        ) : isRecipe ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-highlight/10 text-highlight">
            <ChefHatIcon className="size-5" />
          </span>
        ) : (
          <span
            role="img"
            aria-label={t("planner.ownEntry")}
            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground"
          >
            <PencilLineIcon className="size-5" />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{meal.title}</span>
        {showAvatar && (
          <Avatar size="sm">
            <AvatarFallback
              style={avatarColors(owner?.color ?? SHARED_COLOR)}
              aria-label={owner?.name ?? t("planner.shared")}
            >
              {owner ? owner.name[0] : <UsersIcon className="size-3.5" />}
            </AvatarFallback>
          </Avatar>
        )}
      </button>
    </li>
  );
}
