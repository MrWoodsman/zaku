import { Sun, Moon, Monitor, Check } from "lucide-react";
import { useTheme } from "@/components/core/ThemeProvider";
import { useLanguage } from "@/components/core/LanguageProvider";
import type { MessageKey } from "@/i18n";
import { SettingsSection } from "./SettingsSection";
import { SettingsRow } from "./SettingsRow";

const THEMES: { value: "light" | "dark" | "system"; labelKey: MessageKey; icon: typeof Sun }[] = [
  { value: "light", labelKey: "settings.appearance.light", icon: Sun },
  { value: "dark", labelKey: "settings.appearance.dark", icon: Moon },
  { value: "system", labelKey: "settings.appearance.system", icon: Monitor },
];

export function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <SettingsSection
      title={t("settings.appearance.title")}
      description={t("settings.appearance.description")}
    >
      {THEMES.map(({ value, labelKey, icon: Icon }) => (
        <SettingsRow
          key={value}
          icon={<Icon className="size-4" />}
          label={t(labelKey)}
          onClick={() => setTheme(value)}
          trailing={theme === value ? <Check className="size-4 text-highlight" /> : undefined}
        />
      ))}
    </SettingsSection>
  );
}
