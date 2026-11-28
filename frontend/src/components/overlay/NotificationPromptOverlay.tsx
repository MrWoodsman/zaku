import { Bell, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { showErrorToast } from "@/utils/toastHandler";
import { useLanguage } from "@/components/core/LanguageProvider";


export function NotificationPromptOverlay({ onComplete }: { onComplete: () => void }) {
  const { t } = useLanguage();
  const { isSubscribed, isLoading, subscribe, unsubscribe } = usePushNotifications();

  const handleToggle = async (checked: boolean) => {
    try {
      if (checked) {
        await subscribe();
      } else {
        await unsubscribe();
      }
    } catch (error) {
      showErrorToast(error as Error);
    }
  };

  return (
    <Card className="fixed inset-0 w-full h-full border-none shadow-none bg-background rounded-none flex flex-col justify-between pt-[max(16px,var(--safe-top))]">
      <CardContent className="flex-2">
        <div className="flex h-full items-center justify-center rounded-xl bg-card">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-highlight/20 blur-2xl" />
            <div className="relative flex size-28 items-center justify-center rounded-full bg-highlight/10">
              <Bell className="size-12 text-highlight" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </CardContent>

      <CardHeader>
        <CardTitle className="text-2xl font-semibold tracking-tight">{t("app.notificationPrompt.title")}</CardTitle>
        <p className="text-muted-foreground">
          {t("app.notificationPrompt.description")}
        </p>
      </CardHeader>

      <CardFooter className="flex flex-col gap-4 border-0 bg-transparent pb-[max(16px,var(--safe-bottom))]">
        <label className="flex min-h-12 w-full items-center justify-between rounded-xl bg-card p-3">
          <span className="text-sm font-medium">{t("settings.notifications.push")}</span>
          {isLoading ? (
            <Loader2Icon size={18} className="animate-spin text-muted-foreground" />
          ) : (
            <Switch checked={isSubscribed} onCheckedChange={handleToggle} />
          )}
        </label>

        <Button variant="raised" className="h-12 w-full text-base font-semibold" onClick={onComplete}>
          {t("app.notificationPrompt.next")}
        </Button>
      </CardFooter>
    </Card>
  );
}
