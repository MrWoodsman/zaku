import { ChevronRight, LogOut, Smartphone, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { VersionBadge } from "@/components/common/VersionBadge";
import { MeCard } from "@/components/settings/MeCard";
import { GroupCodeRow } from "@/components/settings/GroupCodeRow";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { SettingsRow } from "@/components/settings/SettingsRow";
import { AppearanceRow } from "@/components/settings/AppearanceRow";
import { LanguageRow } from "@/components/settings/LanguageRow";
import { CurrencyRow } from "@/components/settings/CurrencyRow";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { AppSection } from "@/components/settings/AppSection";
import { useLanguage } from "@/components/core/LanguageProvider";
import { useMembersQuery } from "@/hooks/useMembers";
import { ROUTES } from "@/config/routes";

// Split by who a change reaches: this phone only (appearance, language, notifications) or
// everyone in the group (currency, leaving). Each section says so under its title.
export function SettingsScreen({ groupId, onLeave }: { groupId: string; onLeave: () => void }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data: members } = useMembersQuery();

  return (
    <div className="p-4 space-y-6 pt-[max(16px,var(--safe-top))]">
      <h1 className="text-2xl font-bold tracking-tight">{t("settings.title")}</h1>

      <MeCard groupId={groupId} />

      <SettingsSection
        icon={Smartphone}
        title={t("settings.device.title")}
        description={t("settings.device.description")}
      >
        <AppearanceRow />
        <LanguageRow />
      </SettingsSection>

      <NotificationsSection />

      <SettingsSection
        icon={Users}
        title={t("settings.group.title")}
        description={t("settings.group.description")}
      >
        <SettingsRow
          icon={<Users className="size-4" />}
          label={t("settings.members.title")}
          onClick={() => navigate(ROUTES.SETTINGS_MEMBERS)}
          trailing={
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              {members?.length ?? ""}
              <ChevronRight className="size-4" />
            </span>
          }
        />
        <GroupCodeRow groupId={groupId} />
        <CurrencyRow />
        <SettingsRow
          icon={<LogOut className="size-4" />}
          label={t("settings.group.leave")}
          destructive
          onClick={onLeave}
        />
      </SettingsSection>

      <AppSection />

      <div className="flex flex-col items-center gap-2">
        <VersionBadge />
        <p className="text-xs text-muted-foreground">{t("settings.madeBy")}</p>
      </div>
    </div>
  );
}
