import { useState } from "react";
import { CalendarDaysIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PlannerMeal } from "@shared/types";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { DashboardTile } from "@/features/dashboard/components/DashboardTile";
import { DASHBOARD_MEAL_ENDS_AT } from "@/features/dashboard/dashboardConfig";
import { MEAL_SLOTS } from "@/features/planner/plannerConfig";
import { ROUTES } from "@/config/routes";

// The tile answering "what's next to eat?": the first meal of the day that isn't over yet
// (by DASHBOARD_MEAL_ENDS_AT), e.g. "Obiad / Spaghetti +1". Nothing left today -> an invitation
// to the planner. The full list stays in the "Posiłki na dziś" card below.
export function DashboardNextMeal({ meals }: { meals: PlannerMeal[] }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  // The hour when the screen opened, same as the meals card
  const [hour] = useState(() => new Date().getHours());

  const next = MEAL_SLOTS.map(({ slot, labelKey }) => ({
    labelKey,
    meals: meals.filter((meal) => meal.slot === slot),
    isOver: hour >= DASHBOARD_MEAL_ENDS_AT[slot],
  })).find((group) => !group.isOver && group.meals.length > 0);

  const open = () => navigate(ROUTES.PLANNER);

  if (!next) {
    return (
      <DashboardTile
        icon={CalendarDaysIcon}
        label={t("app.dashboard.today")}
        value={
          <span className="text-muted-foreground">
            {meals.length > 0 ? t("app.dashboard.nothingMoreToday") : t("app.dashboard.mealsTileEmpty")}
          </span>
        }
        textValue
        detail={
          <span className="font-medium text-highlight">{t("app.dashboard.mealsEmptyAction")}</span>
        }
        onClick={open}
      />
    );
  }

  const [first, ...rest] = next.meals;

  return (
    <DashboardTile
      icon={CalendarDaysIcon}
      label={t(next.labelKey)}
      value={first.title}
      textValue
      detail={rest.length > 0 ? t("app.dashboard.moreMeals", { count: rest.length }) : undefined}
      onClick={open}
    />
  );
}
