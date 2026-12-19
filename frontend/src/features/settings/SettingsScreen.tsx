import { ChevronRight, LogOut, Smartphone, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { VersionBadge } from "@/features/settings/components/VersionBadge";
import { NewReleaseCard } from "@/features/settings/components/NewReleaseCard";
import { MeCard } from "@/features/settings/components/MeCard";
import { GroupCodeRow } from "@/features/settings/components/GroupCodeRow";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { SettingsRow } from "@/features/settings/components/SettingsRow";
import { AppearanceRow } from "@/features/settings/components/AppearanceRow";
import { LanguageRow } from "@/features/settings/components/LanguageRow";
import { CurrencyRow } from "@/features/settings/components/CurrencyRow";
import { NotificationsSection } from "@/features/settings/components/NotificationsSection";
import { AppSection } from "@/features/settings/components/AppSection";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useMembersQuery } from "@/features/members/hooks/useMembers";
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

      <NewReleaseCard />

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
