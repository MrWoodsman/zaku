import { Copy, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/core/LanguageProvider";
import { SettingsSection } from "./SettingsSection";
import { SettingsRow } from "./SettingsRow";

export function GroupSection({ groupId, onLeave }: { groupId: string; onLeave: () => void }) {
  const { t } = useLanguage();

  return (
    <SettingsSection
      title={t("settings.group.title")}
      description={t("settings.group.description")}
    >
      <SettingsRow
        label={t("settings.group.id")}
        trailing={
          <div className="flex items-center gap-1">
            <span className="font-mono text-sm font-semibold tracking-wider">{groupId}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                navigator.clipboard.writeText(groupId);
                alert(t("settings.group.copied"));
              }}
            >
              <Copy className="size-4" />
            </Button>
          </div>
        }
      />
      <SettingsRow
        label={t("settings.group.leave")}
        destructive
        onClick={onLeave}
        trailing={<LogOut className="size-4 text-destructive" />}
      />
    </SettingsSection>
  );
}
