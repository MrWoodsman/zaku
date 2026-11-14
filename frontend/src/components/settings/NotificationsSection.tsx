import { Bell, BellOff, Loader2Icon } from "lucide-react";
import { SettingsSection } from "./SettingsSection";
import { SettingsRow } from "./SettingsRow";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/core/LanguageProvider";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { showErrorToast, showSuccessToast } from "@/utils/toastHandler";

export function NotificationsSection() {
  const { t } = useLanguage();
  const { isSupported, permission, isSubscribed, isLoading, subscribe, unsubscribe } =
    usePushNotifications();

  if (!isSupported) return null;

  const handleToggle = async (checked: boolean) => {
    try {
      if (!checked) {
        await unsubscribe();
        showSuccessToast(t("settings.notifications.disabled"));
        return;
      }

      await subscribe();
      if (Notification.permission === "granted") {
        showSuccessToast(t("settings.notifications.enabled"));
      } else {
        showErrorToast(t("settings.notifications.noPermission"));
      }
    } catch (error) {
      showErrorToast(error as Error);
    }
  };

  return (
    <SettingsSection
      title={t("settings.notifications.title")}
      description={t("settings.notifications.description")}
    >
      <SettingsRow
        icon={isSubscribed ? <Bell className="size-4" /> : <BellOff className="size-4" />}
        label={t("settings.notifications.push")}
        trailing={
          isLoading ? (
            <Loader2Icon size={18} className="animate-spin text-muted-foreground" />
          ) : (
            <Switch checked={isSubscribed} onCheckedChange={handleToggle} />
          )
        }
      />
      {permission === "denied" && (
        <p className="px-1 pt-2 text-xs text-muted-foreground/70">
          {t("settings.notifications.blocked")}
        </p>
      )}
    </SettingsSection>
  );
}
