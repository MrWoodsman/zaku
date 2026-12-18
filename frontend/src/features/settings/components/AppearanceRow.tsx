import { ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useTheme } from "@/shared/providers/ThemeProvider";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import type { MessageKey } from "@/i18n";
import { SettingsRow } from "@/features/settings/components/SettingsRow";

type Theme = "light" | "dark" | "system";

const THEMES: { value: Theme; labelKey: MessageKey; icon: typeof Sun }[] = [
  { value: "light", labelKey: "settings.appearance.light", icon: Sun },
  { value: "dark", labelKey: "settings.appearance.dark", icon: Moon },
  { value: "system", labelKey: "settings.appearance.system", icon: Monitor },
];

// One row with a picker, like Language - three rows for one choice made the list long
export function AppearanceRow() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  const current = THEMES.find((option) => option.value === theme) ?? THEMES[2];
  const CurrentIcon = current.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SettingsRow
          icon={<CurrentIcon className="size-4" />}
          label={t("settings.appearance.label")}
          onClick={() => {}}
          trailing={
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              {t(current.labelKey)}
              <ChevronDown className="size-4" />
            </span>
          }
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={(value) => setTheme(value as Theme)}>
          {THEMES.map(({ value, labelKey, icon: Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon className="size-4" />
              {t(labelKey)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
