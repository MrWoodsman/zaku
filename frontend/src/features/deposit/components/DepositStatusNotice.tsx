import { format, parseISO } from "date-fns";
import { AlertTriangleIcon, CircleCheckIcon, ClockAlertIcon } from "lucide-react";
import type { Deposit } from "@shared/types";
import { cn } from "@/shared/lib/utils";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { getDaysLeft, getDepositState, parseDbDate } from "@/features/deposit/depositStatus";

interface DepositStatusNoticeProps {
  deposit: Deposit;
}

// Plain-language status above the ticket, so a used or expired voucher is obvious
// before anyone tries to scan it. Nothing is shown for a normal valid voucher.
export function DepositStatusNotice({ deposit }: DepositStatusNoticeProps) {
  const { t, dateLocale } = useLanguage();
  const state = getDepositState(deposit);
  if (state === "active") return null;

  const daysLeft = getDaysLeft(deposit) ?? 0;
  const validUntil = deposit.expiring_date
    ? format(parseISO(deposit.expiring_date), "d MMMM", { locale: dateLocale })
    : "";

  const content = {
    used: {
      icon: CircleCheckIcon,
      title: t("deposit.notice.usedTitle"),
      text: deposit.used_at
        ? t("deposit.notice.markedAt", {
            date: format(parseDbDate(deposit.used_at), t("deposit.notice.markedAtFormat"), {
              locale: dateLocale,
            }),
          })
        : "",
      className: "border-foreground/10 bg-foreground/5 text-foreground",
    },
    expired: {
      icon: AlertTriangleIcon,
      title: t("deposit.notice.expiredTitle"),
      text: t("deposit.notice.expiredText", { date: validUntil, count: Math.abs(daysLeft) }),
      className: "border-destructive/30 bg-destructive/10 text-destructive",
    },
    expiring: {
      icon: ClockAlertIcon,
      title: daysLeft === 0 ? t("deposit.notice.lastDayTitle") : t("deposit.notice.soonTitle"),
      text:
        daysLeft === 0
          ? t("deposit.notice.lastDayText")
          : t("deposit.notice.soonText", { count: daysLeft, date: validUntil }),
      className: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    },
  }[state];

  return (
    <div className={cn("flex gap-3 rounded-xl border p-3", content.className)}>
      <content.icon className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{content.title}</p>
        {content.text && <p className="text-sm opacity-80">{content.text}</p>}
      </div>
    </div>
  );
}
