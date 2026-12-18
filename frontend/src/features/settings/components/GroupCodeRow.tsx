import { Check, Copy, Hash } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { showErrorToast, showSuccessToast } from "@/shared/utils/toastHandler";
import { cn } from "@/shared/lib/utils";
import { SettingsRow } from "@/features/settings/components/SettingsRow";

// The group code, ready to share. The whole row copies it - a bigger target than the icon.
export function GroupCodeRow({ groupId }: { groupId: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  // The check mark is the confirmation, then the icon goes back to "copy"
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(groupId);
      setCopied(true);
      showSuccessToast(t("settings.group.copied"));
    } catch {
      // The browser said no (permission, insecure page) - say it in the app's words, and show
      // the code so it can be typed in
      showErrorToast(t("settings.group.copyFailed", { code: groupId }));
    }
  };

  return (
    <SettingsRow
      icon={<Hash className="size-4" />}
      label={t("settings.group.code")}
      description={t("settings.group.codeHint")}
      onClick={copyCode}
      trailing={
        <span className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold tracking-wider">{groupId}</span>
          <span className="relative flex size-4 items-center justify-center text-muted-foreground">
            <Copy
              className={cn(
                "absolute size-4 transition-opacity duration-150",
                copied && "opacity-0",
              )}
            />
            <Check
              className={cn(
                "absolute size-4 text-highlight transition-opacity duration-150",
                !copied && "opacity-0",
              )}
            />
          </span>
        </span>
      }
    />
  );
}
