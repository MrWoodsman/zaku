import { ChevronDown, Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { LANGUAGES, type Language } from "@/i18n";
import { SettingsRow } from "@/features/settings/components/SettingsRow";

// Only this device - each phone can use its own language
export function LanguageRow() {
  const { language, setLanguage, t } = useLanguage();
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SettingsRow
          icon={<Languages className="size-4" />}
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
  );
}
