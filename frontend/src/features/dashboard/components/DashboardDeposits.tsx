import { TicketSlashIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { DepositListParams } from "@shared/types";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { DashboardTile } from "@/features/dashboard/components/DashboardTile";
import { Skeleton } from "@/shared/ui/skeleton";
import {
  formatDepositValue,
  getDaysLeft,
  getDepositState,
  getExpiryLabel,
} from "@/features/deposit/depositStatus";
import { DASHBOARD_URGENT_DAYS } from "@/features/dashboard/dashboardConfig";
import { ROUTES } from "@/config/routes";
import { useDepositsInfiniteQuery, useDepositSummaryQuery } from "@/features/deposit/hooks/useDeposits";
import { useCurrency } from "@/shared/hooks/useGroupSettings";

// Same sort the deposit screen starts with (soonest expiry first), without the used ones.
// Defined once, so the query key stays the same between renders.
const PARAMS: DepositListParams = {
  sort: "expiry",
  order: "asc",
  showUsed: false,
};

// The wide tile at the top: money waiting in deposit vouchers. It turns orange only when a
// voucher runs out today or tomorrow - the one moment the screen should shout. The rest of the
// time it's a plain tile, so orange keeps meaning "now".
export function DashboardDeposits({ className }: { className?: string }) {
  const navigate = useNavigate();
  const { t, locale, dateLocale } = useLanguage();
  const currency = useCurrency();

  const { data: summary } = useDepositSummaryQuery();
  const { data } = useDepositsInfiniteQuery(PARAMS);

  // Keeps the tile's place while loading, so the grid doesn't jump
  if (!summary) return <Skeleton className={`min-h-28 rounded-xl ${className ?? ""}`} />;

  const open = () => navigate(ROUTES.DEPOSIT_SCREEN);

  if (summary.count === 0) {
    return (
      <DashboardTile
        icon={TicketSlashIcon}
        label={t("app.dashboard.depositSectionTitle")}
        value={t("app.dashboard.depositCardEmpty")}
        textValue
        detail={
          <span className="font-medium text-highlight">
            {t("app.dashboard.depositCardEmptyAction")}
          </span>
        }
        onClick={open}
        className={className}
      />
    );
  }

  // The first page already comes sorted by expiry. Expired ones can't be spent; of the rest,
  // the ones running out today or tomorrow make the tile urgent.
  const usable = (data?.pages[0]?.items ?? [])
    .filter((d) => {
      const state = getDepositState(d);
      return state === "active" || state === "expiring";
    })
    .sort((a, b) =>
      (a.expiring_date ?? "9999-12-31").localeCompare(b.expiring_date ?? "9999-12-31"),
    );
  const urgentOnes = usable.filter((d) => {
    const daysLeft = getDaysLeft(d);
    return daysLeft !== null && daysLeft <= DASHBOARD_URGENT_DAYS;
  });
  const urgent = urgentOnes.length > 0;

  // One voucher: which one and when - "Lidl 6,50 zł · wygasa jutro".
  // Several: how many and how much in total - "3 kupony na 7,50 zł wygasają jutro".
  const urgentDetail = () => {
    const [first] = urgentOnes;
    if (urgentOnes.length === 1) {
      return `${first.shop_name ?? "–"} ${formatDepositValue(first.value, locale, currency)} · ${getExpiryLabel(first, t, dateLocale)}`;
    }
    const days = new Set(urgentOnes.map((d) => getDaysLeft(d)));
    const when =
      days.size > 1
        ? t("app.dashboard.urgentWhen.soon")
        : days.has(0)
          ? t("app.dashboard.urgentWhen.today")
          : t("app.dashboard.urgentWhen.tomorrow");
    const amount = urgentOnes.reduce((sum, d) => sum + d.value, 0);
    return t("app.dashboard.depositUrgentMany", {
      count: urgentOnes.length,
      amount: formatDepositValue(amount, locale, currency),
      when,
    });
  };

  const detail = urgent
    ? urgentDetail()
    : t("app.dashboard.depositCardCount", { count: summary.count });

  return (
    <DashboardTile
      icon={TicketSlashIcon}
      label={t("app.dashboard.depositSectionTitle")}
      value={formatDepositValue(summary.total, locale, currency)}
      detail={detail}
      urgent={urgent}
      onClick={open}
      className={className}
    />
  );
}
