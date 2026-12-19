import { ArrowUpRightIcon, DownloadIcon } from "lucide-react";
import { useNewRelease } from "@/features/settings/hooks/useNewRelease";
import { useLanguage } from "@/shared/providers/LanguageProvider";

// Tells that the server can be updated. A hint only - the app can't update itself
export function NewReleaseCard() {
  const { t } = useLanguage();
  const newRelease = useNewRelease();

  if (!newRelease) return null;

  return (
    <a
      href={newRelease.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-14 items-center gap-3 rounded-xl bg-card px-4 py-3 transition-transform duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-highlight/15 text-highlight">
        <DownloadIcon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium tabular-nums">
          {t("settings.app.newRelease", { version: newRelease.version })}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
          {t("settings.app.newReleaseHint")}
        </span>
      </span>
      <ArrowUpRightIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </a>
  );
}
