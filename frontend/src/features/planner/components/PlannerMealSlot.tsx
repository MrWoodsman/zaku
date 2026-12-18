import { ChefHatIcon, PencilLineIcon, PlusIcon, UsersIcon, XIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { MealSlot, PlannerMeal, PlannerPerson } from "@shared/types";
import { MealAddOverlay } from "@/features/planner/overlays/MealAddOverlay";
import { Button } from "@/shared/ui/button";
import { ROUTES } from "@/config/routes";
import { SHARED_COLOR } from "@/features/planner/plannerConfig";
import { useDeletePlannerMealMutation } from "@/features/planner/hooks/usePlanner";
import { formatPortions } from "@/shared/utils/plural";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { avatarColors } from "@/shared/utils/avatarColors";

interface PlannerMealSlotProps {
  slot: MealSlot;
  label: string;
  date: string; // yyyy-MM-dd
  dateLabel: string;
  meals: PlannerMeal[];
  people: PlannerPerson[];
  // Who new meals are added for; null = shared. Also decides whether names are shown on the rows.
  person: PlannerPerson | null;
  // Display only (dashboard): no remove / add buttons, and an empty slot isn't shown at all
  readOnly?: boolean;
  personsStyle?: "simple" | "avatars";
}

// One meal of the day (breakfast / lunch / dinner): its planned meals and a "+" to add another
export function PlannerMealSlot({
  slot,
  label,
  date,
  dateLabel,
  meals,
  people,
  person,
  readOnly = false,
  personsStyle = "simple",
}: PlannerMealSlotProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { mutate: deleteMeal, isPending: isDeleting } = useDeletePlannerMealMutation();

  if (readOnly && meals.length === 0) return null;

  return (
    // A label over one card: a row per planned meal, and "+ Add" as the last row
    // (docs/DESIGN.md - a collection is one card with rows)
    <section>
      <h2 className="px-1 pb-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </h2>
      <div className="overflow-hidden rounded-xl bg-card [&>*:not(:first-child)_[data-row]]:border-t">
        {meals.map((meal) => {
          const owner = people.find((p) => p.id === meal.person_id);
          const isRecipe = Boolean(meal.recipe_id);
          // Who it's for (only when it's not obvious), the servings it was planned for, and whether
          // it feeds the shopping list
          const subtitle = [
            !person ? (owner ? owner.name : t("planner.shared")) : null,
            meal.servings ? formatPortions(meal.servings, t) : null,
            meal.has_ingredients ? null : t("planner.noIngredients"),
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <div key={meal.id} className="pl-4">
              <div data-row className="flex items-stretch gap-1 border-border/60">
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
                  className="-ml-4 flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left transition-colors enabled:active:bg-muted motion-reduce:transition-none"
                >
                  {meal.image_url ? (
                    <img
                      src={meal.image_url}
                      alt=""
                      className="size-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : isRecipe ? (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                      <ChefHatIcon className="size-5" />
                    </span>
                  ) : (
                    // A note, not a recipe: a dashed pencil tile says "just a reminder, no ingredients"
                    <span
                      role="img"
                      aria-label={t("planner.ownEntry")}
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground"
                    >
                      <PencilLineIcon className="size-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{meal.title}</span>
                    {/* With one person selected every row is theirs or shared - a name would be noise */}
                    {subtitle && (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {/* Whose meal at a glance: the person's color, grey = shared */}
                        {personsStyle === "simple" && !person && (
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: owner?.color ?? SHARED_COLOR }}
                          />
                        )}
                        <span className="truncate">{subtitle}</span>
                      </span>
                    )}
                  </span>
                </button>

                {!readOnly && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="self-center"
                    aria-label={t("planner.removeFromPlan", { title: meal.title })}
                    disabled={isDeleting}
                    onClick={() => deleteMeal(meal.id)}
                  >
                    <XIcon className="text-muted-foreground" />
                  </Button>
                )}

                {/* PERSON AVATARS === STYLE */}
                {/* With one person selected, their own meals need no avatar - every row is theirs.
                Only shared ones are marked (a single grey avatar, below). */}
                {personsStyle == "avatars" && !(person && owner) && (
                  <div className="flex items-center justify-center pr-1.5">
                    {owner ? (
                      // The person this meal is for
                      <Avatar>
                        {/* FOR FUTURE MABY ADD PROFILE PICTURE */}
                        {/* <AvatarImage src="" /> */}
                        <AvatarFallback style={avatarColors(owner.color)} aria-label={owner.name}>
                          {owner.name[0]}
                        </AvatarFallback>
                      </Avatar>
                    ) : !person && people.length > 0 ? (
                      // Shared, viewing everyone: all people, overlapping. Solid mix + a ring in the row's color, so
                      // where they overlap they don't show through each other. With more than 3
                      // people the 3rd slot becomes "+N"; a tap lists everyone by name.
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            aria-label={t("planner.shared")}
                            className="flex min-h-11 items-center rounded-full px-1 transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                          >
                            <span className="flex -space-x-2.5">
                              {(people.length > 3 ? people.slice(0, 2) : people).map((p) => (
                                <Avatar key={p.id} className="ring-2 ring-card">
                                  <AvatarFallback style={avatarColors(p.color, "var(--card)")}>
                                    {p.name[0]}
                                  </AvatarFallback>
                                </Avatar>
                              ))}
                              {people.length > 3 && (
                                <Avatar className="ring-2 ring-card">
                                  <AvatarFallback className="bg-secondary text-xs font-medium tabular-nums text-muted-foreground">
                                    +{people.length - 2}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-56 gap-1 p-2">
                          <p className="px-2 pt-1 text-xs font-medium text-muted-foreground">
                            {t("planner.shared")}
                          </p>
                          <ul className="flex max-h-64 flex-col overflow-y-auto">
                            {people.map((p) => (
                              <li key={p.id} className="flex min-h-11 items-center gap-3 px-2">
                                <Avatar size="sm">
                                  <AvatarFallback style={avatarColors(p.color)}>
                                    {p.name[0]}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="truncate text-sm font-medium">{p.name}</span>
                              </li>
                            ))}
                          </ul>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      // Shared while one person is selected (or nobody added yet): a single grey
                      // "people" avatar - listing everyone here would be noise
                      <Avatar>
                        <AvatarFallback
                          style={avatarColors(SHARED_COLOR)}
                          aria-label={t("planner.shared")}
                        >
                          <UsersIcon className="size-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {!readOnly && (
          <MealAddOverlay
            date={date}
            dateLabel={dateLabel}
            slot={slot}
            slotLabel={label}
            person={person}
          >
            <button
              type="button"
              aria-label={t("planner.addToSlot", { slot: label })}
              className="block w-full pl-4 text-left transition-colors active:bg-muted motion-reduce:transition-none"
              onClick={(e) => e.currentTarget.blur()}
            >
              <span
                data-row
                className="flex min-h-12 items-center gap-3 border-border/60 text-sm font-medium text-highlight"
              >
                <span className="flex size-10 shrink-0 items-center justify-center">
                  <PlusIcon className="size-5" />
                </span>
                {t("common.add")}
              </span>
            </button>
          </MealAddOverlay>
        )}
      </div>
    </section>
  );
}
