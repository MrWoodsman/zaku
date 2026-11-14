import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/core/LanguageProvider";
import { CURRENCIES, CURRENCY_FLAGS, type CurrencyCode } from "@/config/currencies";
import { useCurrency, useSetCurrencyMutation } from "@/hooks/useGroupSettings";
import { showSuccessToast } from "@/utils/toastHandler";
import { SettingsSection } from "./SettingsSection";
import { SettingsRow } from "./SettingsRow";

// "PLN - złoty polski" / "PLN - Polish Zloty": the name comes from the browser, in the app's language
const useCurrencyName = () => {
  const { locale } = useLanguage();
  const names = new Intl.DisplayNames(locale, { type: "currency" });
  return (code: string) => `${code} · ${names.of(code) ?? code}`;
};

// Shared by the whole group, like the group code itself
export function CurrencySection() {
  const { t } = useLanguage();
  const currency = useCurrency();
  const { mutate: setCurrency } = useSetCurrencyMutation();
  const currencyName = useCurrencyName();

  const handleChange = (next: string) => {
    if (next === currency) return;
    setCurrency(next as CurrencyCode, {
      onSuccess: () => showSuccessToast(t("settings.currency.changed", { currency: next })),
    });
  };

  return (
    <SettingsSection
      title={t("settings.currency.title")}
      description={t("settings.currency.description")}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SettingsRow
            label={t("settings.currency.label")}
            onClick={() => {}}
            trailing={
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className={`fi fi-${CURRENCY_FLAGS[currency as CurrencyCode] ?? "xx"} rounded-xs`} />
                {currency}
                <ChevronDown className="size-4" />
              </span>
            }
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-h-72">
          <DropdownMenuRadioGroup value={currency} onValueChange={handleChange}>
            {CURRENCIES.map((code) => (
              <DropdownMenuRadioItem key={code} value={code}>
                <span className={`fi fi-${CURRENCY_FLAGS[code]} rounded-xs`} />
                {currencyName(code)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SettingsSection>
  );
}
