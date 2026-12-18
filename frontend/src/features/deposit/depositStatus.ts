import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { Locale } from "date-fns";
import type { Deposit } from "@shared/types";
import type { TranslateFn } from "@/i18n";

// Below this many days left a voucher is highlighted as "expiring soon"
export const EXPIRING_SOON_DAYS = 7;

export type DepositState = "active" | "expiring" | "expired" | "used";

// SQLite datetime ("2026-09-28 10:00:00") -> Date. The "T" keeps it parseable on iOS Safari.
export const parseDbDate = (value: string) => parseISO(value.replace(" ", "T"));

export const getDaysLeft = (deposit: Deposit) =>
  deposit.expiring_date
    ? differenceInCalendarDays(parseISO(deposit.expiring_date), new Date())
    : null;

export const getDepositState = (deposit: Deposit): DepositState => {
  if (deposit.used_at) return "used";
  const daysLeft = getDaysLeft(deposit);
  if (daysLeft === null) return "active";
  if (daysLeft < 0) return "expired";
  if (daysLeft <= EXPIRING_SOON_DAYS) return "expiring";
  return "active";
};

const currencyFormatters = new Map<string, Intl.NumberFormat>();

// 0.5 PLN -> "0,50 zł" (pl-PL) / "PLN 0.50" (en-GB); currency is the group's (ISO code)
export const formatDepositValue = (value: number, locale: string, currency: string) => {
  const key = `${locale}|${currency}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency });
    currencyFormatters.set(key, formatter);
  }
  return formatter.format(value);
};

// Short, human text for the card's second line
export const getExpiryLabel = (deposit: Deposit, t: TranslateFn, dateLocale: Locale) => {
  if (deposit.used_at) {
    return t("deposit.expiry.usedOn", {
      date: format(parseDbDate(deposit.used_at), "d MMM", { locale: dateLocale }),
    });
  }

  const daysLeft = getDaysLeft(deposit);
  if (daysLeft === null || !deposit.expiring_date) return t("deposit.expiry.noDate");

  const date = format(parseISO(deposit.expiring_date), "d MMM", { locale: dateLocale });

  // "expired 21 Sep" read like "valid until 21 Sep" - say clearly it's past the date
  if (daysLeft < 0) return t("deposit.expiry.overdue", { date });
  if (daysLeft === 0) return t("deposit.expiry.today");
  if (daysLeft === 1) return t("deposit.expiry.tomorrow");
  if (daysLeft <= EXPIRING_SOON_DAYS) return t("deposit.expiry.inDays", { count: daysLeft });

  return t("deposit.expiry.untilAndDays", { date, count: daysLeft });
};

// Amount typed with the decimal keypad: keep digits and a single separator,
// so "0,50" / "0.50" both work and nothing else can be typed in
export const sanitizeAmountInput = (value: string) => {
  const cleaned = value.replace(/[^\d.,]/g, "");
  const separatorIndex = cleaned.search(/[.,]/);
  if (separatorIndex === -1) return cleaned;
  return (
    cleaned.slice(0, separatorIndex + 1) + cleaned.slice(separatorIndex + 1).replace(/[.,]/g, "")
  );
};

// 0.5 -> "0,50" / "0.50": an amount for an input field, with the decimal separator of the language
export const formatAmountInput = (value: number, locale: string) =>
  value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });

// "0,50" -> 0.5 (Polish keyboards type a comma); empty / invalid -> NaN
export const parseAmount = (value: string | number) => Number(String(value).replace(",", "."));

// Pre-filled "valid for" days when adding a voucher - change it here if most vouchers
// use a different period
export const DEFAULT_VALID_DAYS = 30;

// Expiry = received date + valid days, or undefined while the input is incomplete
export const computeExpiryDate = (receivedDate: Date | undefined, validDays: number | string) =>
  receivedDate && Number.isInteger(Number(validDays)) && Number(validDays) > 0
    ? addDays(receivedDate, Number(validDays))
    : undefined;
