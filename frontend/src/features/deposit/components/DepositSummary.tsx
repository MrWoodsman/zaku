import type { DepositSummaryData } from "@shared/types";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useCurrency } from "@/shared/hooks/useGroupSettings";
import { formatDepositValue } from "@/features/deposit/depositStatus";

interface DepositSummaryProps {
  summary: DepositSummaryData | undefined;
}

// "How much money is waiting" - computed on the server over ALL usable vouchers,
// because the list below is loaded page by page. A plain card led by the amount, like the
// dashboard tile; orange only for the part that runs out soon.
export function DepositSummary({ summary }: DepositSummaryProps) {
  const { t, locale } = useLanguage();
  const currency = useCurrency();

  return (
    <div className="rounded-xl bg-card px-4 py-3.5">
      <p className="text-xs font-medium text-muted-foreground">{t("deposit.summary.toCollect")}</p>
      <p className="mt-1 text-3xl leading-none font-semibold tracking-[-0.03em] tabular-nums">
        {summary ? formatDepositValue(summary.total, locale, currency) : "–"}
      </p>
      {summary && (
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("deposit.summary.countLine", { count: summary.count })}
          {summary.expiringCount > 0 && (
            <>
              {" · "}
              <span className="font-medium text-highlight">
                {t("deposit.summary.expiringLine", { count: summary.expiringCount })}
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}
