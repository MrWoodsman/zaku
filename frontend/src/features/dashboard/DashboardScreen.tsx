import { useLanguage } from "@/shared/providers/LanguageProvider";
import { DashboardCardHeader } from "@/features/dashboard/components/DashboardCardHeader";
import { DashboardDeposits } from "@/features/dashboard/components/DashboardDeposits";
import { ProgressRing } from "@/shared/components/ProgressRing";
import { QuickCreate } from "@/features/dashboard/components/QuickCreate";
import { DashboardMeals } from "@/features/dashboard/components/DashboardMeals";
import { DashboardPersonPicker } from "@/features/dashboard/components/DashboardPersonPicker";
import { DashboardTasks } from "@/features/dashboard/components/DashboardTasks";
import { EmptyInvite } from "@/features/dashboard/components/EmptyInvite";
import { DASHBOARD_MAX_LISTS } from "@/features/dashboard/dashboardConfig";
import { ROUTES } from "@/config/routes";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { useAllShoppingListsQuery } from "@/features/shopping/hooks/useLists";
import { useMe } from "@/features/members/hooks/useMembers";
import { useKeptScroll } from "@/shared/hooks/useKeptScroll";
import { usePlannerDay } from "@/features/planner/hooks/usePlannerDay";
import { toDateKey } from "@/features/planner/plannerDates";
import { cn } from "@/shared/lib/utils";
import { format } from "date-fns";
import {
  ChevronRightIcon,
  UserRoundIcon,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function DashboardScreen() {
  const navigate = useNavigate();
  const { t, dateLocale } = useLanguage();

  // Today, fixed when the screen opens
  const [today] = useState(() => new Date());
  const todayKey = toDateKey(today);

  // The same data and rules as the planner screen
  const { people, person, setPersonId, dayQuery, dayMeals } =
    usePlannerDay(todayKey);

  const listsQuery = useAllShoppingListsQuery();
  const lists = listsQuery.data ?? [];
  const isLoadingLists = listsQuery.isLoading;
  // The request failed and there's nothing older to show: say so, instead of "no lists"
  const listsFailed = listsQuery.isError && !listsQuery.data;
  const mealsFailed = dayQuery.isError && !dayQuery.data;
  // Only lists with something left to buy are listed here; the rest are under "Wszystkie"
  const openLists = lists.filter((list) => list.itemsIn > list.completedCount);
  // Everything still to buy, across all lists
  const toBuy = openLists.reduce((sum, list) => sum + list.itemsIn - list.completedCount, 0);

  // The greeting uses your name once this phone knows who you are (Settings -> who are you)
  const me = useMe();

  // Coming back from a list, a recipe etc. lands where you left
  const scroll = useKeptScroll("dashboard");

  return (
    <>
      {/* pb-24: room for the "+" so it never covers the last list */}
      <div
        ref={scroll.ref}
        onScroll={scroll.onScroll}
        className="relative z-10 h-full w-full overflow-y-auto p-4 pt-[max(16px,var(--safe-top))] pb-24"
      >
        {/* === NAGLOWEK === */}
        <header className="pb-5">
          <p className="text-sm text-muted-foreground first-letter:uppercase">
            {format(today, "EEEE, d MMMM", { locale: dateLocale })}
          </p>
          {/* Title and avatar share one row, centered on each other - like the large title and
            profile picture in iOS apps. Short greeting ("Cześć, Mikołaj") so the name fits. */}
          <div className="flex items-center gap-3">
            <h1 className="min-w-0 flex-1 text-3xl font-semibold tracking-tight text-balance break-words">
              {me
                ? t("app.dashboard.welcomeTitleNamed", { name: me.name })
                : t("app.dashboard.welcomeTitle")}
            </h1>

            {/* Opens Settings, where the card at the top says who this phone is */}
            <button
              type="button"
              onClick={() => navigate(ROUTES.SETTINGS)}
              aria-label={t("app.dashboard.profile")}
              className="relative shrink-0 rounded-full transition-transform duration-160 ease-snappy after:absolute after:-inset-0.5 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {me ? (
                <MemberAvatar
                  name={me.name}
                  color={me.color}
                  className="size-10 text-base"
                />
              ) : (
                <span className="flex size-10 items-center justify-center rounded-full bg-card text-muted-foreground">
                  <UserRoundIcon className="size-5" />
                </span>
              )}
            </button>
          </div>
        </header>

        <div className="flex flex-col gap-6">
          {/* === KUPONY: money that can run out. The only tile - it shows just when there are
            vouchers; everything else has one place, its section below. === */}
          <DashboardDeposits />

          {/* === POSILKI NA DZIS: the full day, a row per dish; over meals are folded. With
            nothing planned it's an invitation, like the other sections. === */}
          {!dayQuery.isLoading && (
            <section>
              <DashboardCardHeader
                title={t("app.dashboard.mealsCardTitle")}
                actionLabel={t("app.dashboard.mealsCardActionLabel")}
                onAction={() => navigate(ROUTES.PLANNER)}
              >
                <DashboardPersonPicker
                  people={people}
                  person={person}
                  onSelect={setPersonId}
                />
              </DashboardCardHeader>

              {dayMeals.length > 0 ? (
                <DashboardMeals
                  meals={dayMeals}
                  people={people}
                  person={person}
                />
              ) : mealsFailed ? (
                <EmptyInvite
                  label={t("app.dashboard.mealsNotLoaded")}
                  action={t("app.dashboard.retry")}
                  onClick={() => dayQuery.refetch()}
                />
              ) : (
                <EmptyInvite
                  label={t("app.dashboard.mealsEmpty")}
                  action={t("app.dashboard.mealsEmptyAction")}
                  onClick={() => navigate(ROUTES.PLANNER)}
                />
              )}
            </section>
          )}

          {/* === ZADANIA: overdue, today's and undated ones, ticked off in place === */}
          <DashboardTasks />

          {/* === LISTY ZAKUPOW: one grouped card with rows, so it reads differently from the meals.
            Always there once loaded - with no lists it's an invitation, like the meals. === */}
          {!isLoadingLists && (
            <section>
              <DashboardCardHeader
                title={
                  toBuy > 0
                    ? t("app.dashboard.shopingCardTitleToBuy", { count: toBuy })
                    : t("app.dashboard.shopingCardTitle")
                }
                actionLabel={t("app.dashboard.shopingCardActionLabel")}
                onAction={() => navigate(ROUTES.SHOPPING_LISTS)}
              />
              {listsFailed ? (
                <EmptyInvite
                  label={t("app.dashboard.shopingCardNotLoaded")}
                  action={t("app.dashboard.retry")}
                  onClick={() => listsQuery.refetch()}
                />
              ) : lists.length === 0 ? (
                <EmptyInvite
                  label={t("app.dashboard.shopingCardEmpty")}
                  action={t("app.dashboard.shopingCardEmptyAction")}
                  onClick={() => navigate(ROUTES.SHOPPING_LISTS)}
                />
              ) : openLists.length === 0 ? (
                <EmptyInvite
                  label={t("app.dashboard.allBought")}
                  action={t("app.dashboard.shopingCardOpenLists")}
                  onClick={() => navigate(ROUTES.SHOPPING_LISTS)}
                />
              ) : (
                <ul className="overflow-hidden rounded-xl bg-card">
                  {openLists.slice(0, DASHBOARD_MAX_LISTS).map((list, index) => (
                    <li key={list.id}>
                      <button
                        type="button"
                        onClick={() => navigate(ROUTES.LIST_DETAIL(list.id))}
                        className="block w-full px-4 text-left transition-colors active:bg-muted motion-reduce:transition-none"
                      >
                        {/* Separator inset from the card edges, none above the first row */}
                        <span
                          className={cn(
                            "flex min-h-14 items-center gap-3 py-2",
                            index > 0 && "border-t border-border/60",
                          )}
                        >
                          <ProgressRing
                            done={list.completedCount}
                            total={list.itemsIn}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {list.name}
                            </span>
                            <span className="block text-xs text-muted-foreground tabular-nums">
                              {t("app.dashboard.shopingListProgress", {
                                done: list.completedCount,
                                total: list.itemsIn,
                              })}
                            </span>
                          </span>
                          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground opacity-60" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Outside the scrolling area, so it stays put */}
      <QuickCreate />
    </>
  );
}
