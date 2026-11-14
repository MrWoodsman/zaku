import { VersionBadge } from "@/components/common/VersionBadge";
import { GroupSection } from "@/components/settings/GroupSection";
import { CurrencySection } from "@/components/settings/CurrencySection";
import { AppearanceSection } from "@/components/settings/AppearanceSection";
import { LanguageSection } from "@/components/settings/LanguageSection";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { AppSection } from "@/components/settings/AppSection";
import { useLanguage } from "@/components/core/LanguageProvider";

export function SettingsScreen({ groupId, onLeave }: { groupId: string; onLeave: () => void }) {
  const { t } = useLanguage();

  return (
    <div className="p-4 space-y-6 pt-[max(16px,var(--safe-top))]">
      <h1 className="text-2xl font-bold tracking-tight">{t("settings.title")}</h1>

      <GroupSection groupId={groupId} onLeave={onLeave} />
      <CurrencySection />
      <AppearanceSection />
      <LanguageSection />
      <NotificationsSection />
      <AppSection />

      <div className="flex flex-col items-center gap-2">
        <VersionBadge />
        <p className="text-xs text-muted-foreground">{t("settings.madeBy")}</p>
      </div>
    </div>
  );
}
