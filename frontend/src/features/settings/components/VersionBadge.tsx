import { useState } from "react";
import { Badge } from "@/shared/ui/badge";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { Button } from "@/shared/ui/button";
import { ArrowUpRightIcon, HistoryIcon } from "lucide-react";
import { CHANGELOG } from "@/config/changelog";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { ReleaseChanges } from "@/features/settings/components/ReleaseChanges";


export function VersionBadge() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  // HISTORIA ZMIAN jest w config/changelog.ts (najnowsza wersja ZAWSZE jako pierwsza)
  const changelog = CHANGELOG;

  // 2. AUTOMATYZACJA: Pobieramy dane najnowszej wersji z samego góry tablicy
  const [latestRelease, ...olderReleases] = changelog;

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        {/* Badge automatycznie wyświetli np. "v0.2.0" na podstawie pierwszego wpisu */}
        <Badge
          variant="secondary"
          className="gap-1.5 cursor-pointer hover:bg-secondary/80 transition-colors active:scale-95 tabular-nums"
        >
          v{latestRelease.version} <ArrowUpRightIcon className="size-3 opacity-60" />
        </Badge>
      </DrawerTrigger>

      <DrawerContent
        className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        {/* Same header as WhatsNewOverlay, so both read as one feature */}
        <DrawerHeader className="items-center px-0 pb-4 text-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 rounded-full bg-highlight/20 blur-xl" />
            <div className="relative flex size-14 items-center justify-center rounded-full bg-highlight/10 text-highlight">
              <HistoryIcon className="size-7" />
            </div>
          </div>
          <DrawerTitle className="text-xl">{t("app.version.history")}</DrawerTitle>
          <DrawerDescription>{t("app.version.description")}</DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-6 max-h-[55vh] overflow-y-auto pr-1" data-vaul-no-drag>
          {/* Najnowsza wersja - wyróżniona karta, żeby od razu było widać co nowego */}
          <div className="flex flex-col gap-2.5 rounded-xl bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-foreground tabular-nums">
                  v{latestRelease.version}
                </span>
                <span className="text-[10px] bg-highlight/15 text-highlight px-2 py-0.5 rounded-full font-semibold">
                  {t("app.version.latest")}
                </span>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{latestRelease.date}</span>
            </div>

            <ReleaseChanges changes={latestRelease.changes} highlighted />
          </div>

          {/* Starsze wersje - stonowane, żeby uwaga zostawała na najnowszej */}
          <div className="flex flex-col gap-5">
            {olderReleases.map((release) => (
              <div
                key={release.version}
                className="flex flex-col gap-2.5 border-b border-border/60 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-foreground/80 tabular-nums">
                    v{release.version}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{release.date}</span>
                </div>

                <ReleaseChanges changes={release.changes} />
              </div>
            ))}
          </div>
        </div>

        <DrawerClose asChild>
          <Button variant="raised" className="mt-5 h-11 w-full">
            {t("common.close")}
          </Button>
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}
