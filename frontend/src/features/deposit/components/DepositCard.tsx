import { CheckIcon } from "lucide-react";
import type { Deposit } from "@shared/types";
import { DepositDetailsOverlay } from "@/features/deposit/overlays/DepositDetailsOverlay";
import { cn } from "@/shared/lib/utils";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useCurrency } from "@/shared/hooks/useGroupSettings";
import { formatDepositValue, getDepositState, getExpiryLabel } from "@/features/deposit/depositStatus";

interface DepositCardProps {
  deposit: Deposit;
}

// One voucher as a row inside a section card (see DepositVouchersScreen): the shop's letter,
// the shop and when it runs out, the amount. Tapping opens the voucher. The state is said in
// words - orange "wygasa jutro" for one about to expire - not with a border or a tinted card.
// The separator sits on [data-row], inset from the card's left edge.
export function DepositCard({ deposit }: DepositCardProps) {
  const { t, locale, dateLocale } = useLanguage();
  const currency = useCurrency();
  const state = getDepositState(deposit);
  const isUsed = state === "used";
  const isExpiring = state === "expiring";
  const isSpent = isUsed || state === "expired";

  return (
    <DepositDetailsOverlay deposit={deposit}>
      <button
        type="button"
        className="block w-full pl-4 text-left transition-colors active:bg-muted motion-reduce:transition-none"
      >
        <span data-row className="flex min-h-16 items-center gap-3 border-border/60 py-2 pr-4">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold",
              isSpent ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {isUsed ? <CheckIcon className="size-5" /> : (deposit.shop_name?.[0] ?? "?")}
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "block truncate text-base font-medium",
                isSpent && "text-muted-foreground",
              )}
            >
              {deposit.shop_name ?? t("deposit.noShop")}
            </span>
            <span className="flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "truncate",
                  isExpiring ? "font-medium text-highlight" : "text-muted-foreground",
                )}
              >
                {getExpiryLabel(deposit, t, dateLocale)}
              </span>
              {/* Last 4 digits to tell similar vouchers apart */}
              {deposit.code && !isUsed && (
                <span className="shrink-0 rounded-sm bg-secondary px-1.5 text-muted-foreground tabular-nums">
                  …{deposit.code.slice(-4)}
                </span>
              )}
            </span>
          </span>

          <span
            className={cn(
              "shrink-0 text-base font-medium tabular-nums",
              isSpent && "text-muted-foreground",
              isUsed && "line-through",
            )}
          >
            {formatDepositValue(deposit.value, locale, currency)}
          </span>
        </span>
      </button>
    </DepositDetailsOverlay>
  );
}
