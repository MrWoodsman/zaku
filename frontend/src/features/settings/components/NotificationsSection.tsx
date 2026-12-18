import { useEffect } from "react";
import { Bell, BellOff, ListChecks, Loader2Icon, Smartphone, TicketSlash } from "lucide-react";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { SettingsRow } from "@/features/settings/components/SettingsRow";
import { Switch } from "@/shared/ui/switch";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { usePushNotifications } from "@/features/notifications/hooks/usePushNotifications";
import {
  useNotificationSettingsQuery,
  useUpdateNotificationSettings,
} from "@/features/notifications/hooks/useNotificationSettings";
import { showErrorToast, showSuccessToast } from "@/shared/utils/toastHandler";
import { cn } from "@/shared/lib/utils";
import type { NotificationSettings } from "@shared/types";

// One switch for "this device gets push at all", then one per kind of notification.
// The kinds stay visible (dimmed) while push is off, so it's clear what turning it on gives.
export function NotificationsSection() {
  const { t, language } = useLanguage();
  const { isSupported, hasServiceWorker, permission, isSubscribed, isLoading, subscribe, unsubscribe } =
    usePushNotifications();
  const noServiceWorker = hasServiceWorker === false;
  const { data: settings } = useNotificationSettingsQuery();
  const updateSettings = useUpdateNotificationSettings();

  // The server writes the notification texts, so it needs this device's language. Language is
  // changed on this same screen, so syncing here is enough.
  const savedLocale = settings?.locale;
  const { mutate: saveSettings } = updateSettings;
  useEffect(() => {
    if (isSubscribed && savedLocale && savedLocale !== language) saveSettings({ locale: language });
  }, [isSubscribed, savedLocale, language, saveSettings]);

  if (!isSupported) return null;

  const handlePushToggle = async (checked: boolean) => {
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

  const kindsDisabled = !isSubscribed || !settings;

  const toggleKind = (key: "listChanges" | "depositReminders", checked: boolean) => {
    const changes: Partial<NotificationSettings> = { locale: language };
    changes[key] = checked;
    updateSettings.mutate(changes);
  };

  const kinds = [
    {
      key: "listChanges" as const,
      icon: ListChecks,
      label: t("settings.notifications.listChanges"),
      description: t("settings.notifications.listChangesHint"),
    },
    {
      key: "depositReminders" as const,
      icon: TicketSlash,
      label: t("settings.notifications.depositReminders"),
      description: t("settings.notifications.depositRemindersHint"),
    },
  ];

  return (
    <SettingsSection
      icon={Smartphone}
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
            <Switch
              checked={isSubscribed}
              disabled={noServiceWorker}
              onCheckedChange={handlePushToggle}
              aria-label={t("settings.notifications.push")}
            />
          )
        }
      />

      {kinds.map(({ key, icon: Icon, label, description }) => (
        <SettingsRow
          key={key}
          icon={<Icon className="size-4" />}
          label={label}
          description={description}
          aria-disabled={kindsDisabled}
          className={cn("transition-opacity duration-200 ease-out", kindsDisabled && "opacity-50")}
          trailing={
            <Switch
              checked={isSubscribed && !!settings?.[key]}
              disabled={kindsDisabled}
              onCheckedChange={(checked) => toggleKind(key, checked)}
              aria-label={label}
              // The row already dims as a whole - don't fade the switch a second time
              className="disabled:opacity-100"
            />
          }
        />
      ))}

      {noServiceWorker ? (
        <p className="px-1 pt-2 text-xs text-muted-foreground/70">
          {t("settings.notifications.noServiceWorker")}
        </p>
      ) : permission === "denied" ? (
        <p className="px-1 pt-2 text-xs text-muted-foreground/70">
          {t("settings.notifications.blocked")}
        </p>
      ) : (
        !isSubscribed && (
          <p className="px-1 pt-2 text-xs text-muted-foreground/70">
            {t("settings.notifications.turnOnFirst")}
          </p>
        )
      )}
    </SettingsSection>
  );
}
