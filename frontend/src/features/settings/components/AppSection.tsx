import { useState } from "react";
import { ChevronRightIcon, SparklesIcon } from "lucide-react";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { SettingsRow } from "@/features/settings/components/SettingsRow";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { WhatsNewOverlay } from "@/features/settings/overlays/WhatsNewOverlay";
import { CHANGELOG, LATEST_VERSION } from "@/config/changelog";

// "What's new" on demand - the same drawer that pops up after an update
export function AppSection() {
  const { t } = useLanguage();
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);

  return (
    <SettingsSection title={t("settings.app.title")}>
      <SettingsRow
        icon={<SparklesIcon className="size-4 text-highlight" />}
        label={t("settings.app.whatsNew", { version: LATEST_VERSION })}
        trailing={<ChevronRightIcon className="size-4 text-muted-foreground" />}
        onClick={() => setIsWhatsNewOpen(true)}
      />
      <WhatsNewOverlay
        releases={isWhatsNewOpen ? CHANGELOG.slice(0, 1) : []}
        onClose={() => setIsWhatsNewOpen(false)}
        openedManually
      />
    </SettingsSection>
  );
}
