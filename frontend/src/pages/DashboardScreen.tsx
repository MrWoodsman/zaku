import { useLanguage } from "@/components/core/LanguageProvider";
import { DashboardCardHeader } from "@/components/dashboard/DashboardCardHeader";
import { DashboardDeposits } from "@/components/dashboard/DashboardDeposits";
import { DashboardMeals } from "@/components/dashboard/DashboardMeals";
import { DashboardPersonPicker } from "@/components/dashboard/DashboardPersonPicker";
import { EmptyInvite } from "@/components/dashboard/EmptyInvite";
import { DASHBOARD_MAX_LISTS } from "@/config/dashboard";
import { ROUTES } from "@/config/routes";
import { MemberAvatar } from "@/components/members/MemberAvatar";
import { useAllShoppingListsQuery } from "@/hooks/useLists";
import { useMe } from "@/hooks/useMembers";
import { usePlannerDay } from "@/hooks/usePlannerDay";
import { toDateKey } from "@/utils/plannerDates";
import { format } from "date-fns";
import {
  CalendarDaysIcon,
  ChevronRightIcon,
  ListChecksIcon,
  ShoppingCartIcon,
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
  // Everything still to buy, across all lists
  const toBuy = lists.reduce(
    (sum, list) => sum + Math.max(0, list.itemsIn - list.completedCount),
    0,
  );

  // The greeting uses your name once this phone knows who you are (Settings -> who are you)
  const me = useMe();

  return (
    <div className="relative z-10 h-full w-full overflow-y-auto p-4 pt-[max(16px,var(--safe-top))] pb-6">
      {/* === NAGLOWEK === */}
      <header className="pb-3">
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
              <MemberAvatar name={me.name} color={me.color} className="size-10 text-base" />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <UserRoundIcon className="size-5" />
              </span>
            )}
          </button>
        </div>
        {toBuy > 0 && (
          <button
            type="button"
            onClick={() => navigate(ROUTES.SHOPPING_LISTS)}
            // -my-1.5 keeps the 44px tap area but lets the button take only 32px of layout
            className="-my-1.5 -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm text-muted-foreground transition-opacity active:opacity-60 motion-reduce:transition-none"
          >
            <ShoppingCartIcon className="size-4" />
            <span>
              <span className="font-medium text-foreground tabular-nums">
                {toBuy}
              </span>{" "}
              {t("app.dashboard.toBuy")}
            </span>
            <ChevronRightIcon className="size-4 opacity-60" />
          </button>
        )}
      </header>

      <div className="flex flex-col gap-6">
        {/* === KUPONY: the one card on this screen, because it's the one with a deadline === */}
        <DashboardDeposits />

        {/* === POSILKI NA DZIS: one compact card, a row per dish === */}
        <section>
          <DashboardCardHeader
            icon={CalendarDaysIcon}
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
            <DashboardMeals meals={dayMeals} people={people} person={person} />
          ) : (
            // Nothing planned: an invitation to plan, not an empty gap (not while still loading)
            !dayQuery.isLoading &&
            (mealsFailed ? (
              <EmptyInvite
                label={t("app.dashboard.mealsNotLoaded")}
                onClick={() => dayQuery.refetch()}
              />
            ) : (
              <EmptyInvite
                label={t("app.dashboard.mealsEmpty")}
                onClick={() => navigate(ROUTES.PLANNER)}
              />
            ))
          )}
        </section>

        {/* === LISTY ZAKUPOW: one grouped card with rows, so it reads differently from the meals.
            Always there once loaded - with no lists it's an invitation, like the meals. === */}
        {!isLoadingLists && (
          <section>
            <DashboardCardHeader
              icon={ListChecksIcon}
              title={t("app.dashboard.shopingCardTitle")}
              actionLabel={t("app.dashboard.shopingCardActionLabel")}
              onAction={() => navigate(ROUTES.SHOPPING_LISTS)}
            />
            {listsFailed ? (
              <EmptyInvite
                label={t("app.dashboard.shopingCardNotLoaded")}
                onClick={() => listsQuery.refetch()}
              />
            ) : lists.length === 0 ? (
              <EmptyInvite
                label={t("app.dashboard.shopingCardEmpty")}
                onClick={() => navigate(ROUTES.SHOPPING_LISTS)}
              />
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {lists.slice(0, DASHBOARD_MAX_LISTS).map((list) => (
                  <li key={list.id}>
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.LIST_DETAIL(list.id))}
                      className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left transition-colors active:bg-muted motion-reduce:transition-none"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {list.name}
                        </span>
                        <span className="block text-xs text-muted-foreground tabular-nums">
                          {list.itemsIn === 0
                            ? t("app.dashboard.shopingListEmpty")
                            : t("app.dashboard.shopingListProgress", {
                                done: list.completedCount,
                                total: list.itemsIn,
                              })}
                        </span>
                        {list.itemsIn > 0 && (
                          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-secondary">
                            <span
                              className="block h-full rounded-full bg-highlight"
                              style={{
                                width: `${Math.round((list.completedCount / list.itemsIn) * 100)}%`,
                              }}
                            />
                          </span>
                        )}
                      </span>
                      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground opacity-60" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
