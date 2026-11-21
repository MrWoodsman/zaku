import { ChevronRightIcon, TicketSlashIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { DepositListParams } from "@shared/types";
import { useLanguage } from "@/components/core/LanguageProvider";
import { DashboardCardHeader } from "@/components/dashboard/DashboardCardHeader";
import { EmptyInvite } from "@/components/dashboard/EmptyInvite";
import {
  formatDepositValue,
  getDaysLeft,
  getDepositState,
  getExpiryLabel,
} from "@/components/deposit/depositStatus";
import { DASHBOARD_MAX_DEPOSITS, DASHBOARD_URGENT_DAYS } from "@/config/dashboard";
import { ROUTES } from "@/config/routes";
import {
  useDepositsInfiniteQuery,
  useDepositSummaryQuery,
} from "@/hooks/useDeposits";
import { useCurrency } from "@/hooks/useGroupSettings";

// Same sort the deposit screen starts with (soonest expiry first), without the used ones.
// Defined once, so the query key stays the same between renders.
const PARAMS: DepositListParams = {
  sort: "expiry",
  order: "asc",
  showUsed: false,
};

// The dashboard's one highlighted card: money waiting in deposit vouchers, soonest expiry first
export function DashboardDeposits() {
  const navigate = useNavigate();
  const { t, locale, dateLocale } = useLanguage();
  const currency = useCurrency();

  const { data: summary } = useDepositSummaryQuery();
  const { data } = useDepositsInfiniteQuery(PARAMS);

  // Wait for the numbers, so the card doesn't flash an empty state first
  if (!summary) return null;

  if (summary.count === 0) {
    return (
      <section>
        <DashboardCardHeader
          icon={TicketSlashIcon}
          title={t("app.dashboard.depositCardEmptyTitle")}
          actionLabel={t("app.dashboard.depositCardActionLabel")}
          onAction={() => navigate(ROUTES.DEPOSIT_SCREEN)}
        />
        <EmptyInvite
          label={t("app.dashboard.depositCardEmpty")}
          onClick={() => navigate(ROUTES.DEPOSIT_SCREEN)}
        />
      </section>
    );
  }

  // The first page is enough: it already comes sorted by expiry. Expired and used ones are
  // left out (they can't be spent), and a voucher without a date goes last.
  const usable = (data?.pages[0]?.items ?? [])
    .filter((d) => {
      const state = getDepositState(d);
      return state === "active" || state === "expiring";
    })
    .sort((a, b) =>
      (a.expiring_date ?? "9999-12-31").localeCompare(
        b.expiring_date ?? "9999-12-31",
      ),
    );
  const shown = usable.slice(0, DASHBOARD_MAX_DEPOSITS);
  // From the server's count, so it's right even when there are more than one page of them
  const more = Math.max(0, summary.count - shown.length);

  return (
    <section className="rounded-xl border border-highlight/20 bg-highlight/10 p-4">
      <button
        type="button"
        onClick={() => navigate(ROUTES.DEPOSIT_SCREEN)}
        className="-mt-1 flex min-h-11 w-full items-center gap-2 text-left text-sm font-medium text-highlight transition-opacity active:opacity-60 motion-reduce:transition-none"
      >
        <TicketSlashIcon className="size-4" />
        <span className="flex-1">{t("app.dashboard.depositCardTitle")}</span>
        <ChevronRightIcon className="size-4 opacity-70" />
      </button>

      <p className="text-4xl font-semibold tracking-tight tabular-nums">
        {formatDepositValue(summary.total, locale, currency)}
      </p>

      <ul className="mt-2">
        {shown.map((deposit) => {
          const daysLeft = getDaysLeft(deposit);
          const isUrgent = daysLeft !== null && daysLeft <= DASHBOARD_URGENT_DAYS;

          return (
            <li
              key={deposit.id}
              className="flex min-h-10 items-center gap-2 border-t border-highlight/20 leading-none"
            >
              <TicketSlashIcon
                size={16}
                className="shrink-0 text-muted-foreground"
              />
              <span className="min-w-0 truncate font-medium">
                {deposit.shop_name ?? "–"}
              </span>
              {isUrgent ? (
                // Today / tomorrow: a solid pill, the loudest thing in the card
                <span className="shrink-0 rounded-full bg-highlight px-2 py-1 text-xs font-semibold text-highlight-foreground">
                  {getExpiryLabel(deposit, t, dateLocale)}
                </span>
              ) : (
                <span className="min-w-0 truncate text-sm text-muted-foreground">
                  {getExpiryLabel(deposit, t, dateLocale)}
                </span>
              )}
              <span className="ml-auto shrink-0 font-medium tabular-nums">
                {formatDepositValue(deposit.value, locale, currency)}
              </span>
            </li>
          );
        })}
      </ul>

      {more > 0 && (
        <button
          type="button"
          onClick={() => navigate(ROUTES.DEPOSIT_SCREEN)}
          className="flex min-h-10 w-full items-center gap-1 border-t border-highlight/20 text-sm font-medium text-highlight transition-opacity active:opacity-60 motion-reduce:transition-none"
        >
          {t("app.dashboard.depositCardMore", { count: more })}
          <ChevronRightIcon className="size-4 opacity-70" />
        </button>
      )}
    </section>
  );
}
