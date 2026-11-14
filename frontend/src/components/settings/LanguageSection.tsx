import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/components/core/LanguageProvider";
import { LANGUAGES, type Language } from "@/i18n";
import { SettingsSection } from "./SettingsSection";
import { SettingsRow } from "./SettingsRow";

export function LanguageSection() {
  const { language, setLanguage, t } = useLanguage();
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <SettingsSection
      title={t("settings.language.title")}
      description={t("settings.language.description")}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SettingsRow
            label={t("settings.language.label")}
            onClick={() => {}}
            trailing={
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className={`fi fi-${current.flag} rounded-xs`} />
                {current.label}
                <ChevronDown className="size-4" />
              </span>
            }
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup
            value={language}
            onValueChange={(value) => setLanguage(value as Language)}
          >
            {LANGUAGES.map(({ code, flag, label }) => (
              <DropdownMenuRadioItem key={code} value={code}>
                <span className={`fi fi-${flag} rounded-xs`} />
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SettingsSection>
  );
}
