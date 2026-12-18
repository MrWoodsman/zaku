// TYPES
import { useEffect, useRef } from "react";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { useItemsCompletedQuery } from "@/features/shopping/hooks/useItems";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { ClockCheckIcon, Loader2Icon, Check } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/shared/ui/empty";
import type { HistoryItem, ShoppingItem } from "@shared/types";
import { convertTimeToHHMM } from "@/features/shopping/utils/convertTimetoHHMM";
import { groupByDay } from "@/features/shopping/utils/groupByDay";
import { displayUnit } from "@/shared/utils/displayUnit";
import { useLanguage } from "@/shared/providers/LanguageProvider";


export function LogsScreen() {
  const { t } = useLanguage();
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useItemsCompletedQuery();

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentinelRef.current || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "300px" }, // ładuje kolejną paczkę zanim user dojedzie do dołu
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="row" rows={8} />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("shopping.itemsLoadFailedTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  const items = data.pages.flatMap((page) => page.items);
  const groupedItems = groupByDay(items);

  return (
    <div className="shopping-lists-list h-full flex flex-col bg-background">
      <ScreenHeader title={t("shopping.history.title")} />

      {/* CONTENT */}
      {items.length === 0 ? (
        <div className="flex-1 px-4 pb-4">
          <Empty className="h-full rounded-xl bg-card">
            <EmptyHeader>
              <EmptyMedia className="size-14 rounded-full bg-secondary text-muted-foreground">
                <ClockCheckIcon className="size-6" />
              </EmptyMedia>
              <EmptyTitle>{t("shopping.history.emptyTitle")}</EmptyTitle>
              <EmptyDescription>
                {t("shopping.history.emptyDescription")}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent />
          </Empty>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 space-y-6 scrollbar-gutter-stable pb-4">
          {Object.entries(groupedItems)
            .sort(([dayA], [dayB]) => (dayA < dayB ? 1 : -1))
            .map(([day, items]: [string, HistoryItem[]]) => (
              <div key={day} className="day-group">
                <h2 className="px-1 pb-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {day}
                </h2>
                <div className="overflow-hidden rounded-xl bg-card [&>*:not(:first-child)_[data-row]]:border-t">
                  {items.map((item) => (
                    <HistoryItem item={item} key={item.id} />
                  ))}
                </div>
              </div>
            ))}

          {/* SENTINEL - ładuje kolejną stronę gdy wjedzie w viewport */}
          <div ref={sentinelRef} className="h-1" />
          {isFetchingNextPage && (
            <div className="flex justify-center py-4 text-foreground/50">
              <Loader2Icon size={18} className="animate-spin" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface HistoryItemProps {
  item: ShoppingItem & {
    completed_at: string;
  };
}

export function HistoryItem({ item }: HistoryItemProps) {
  const { t } = useLanguage();

  return (
    // A row inside the day's card - bought things, so a quiet check, not an orange one
    <div className="pl-4">
      <div data-row className="flex min-h-14 items-center gap-3 border-border/60 py-2 pr-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Check className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{item.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {item.quantity} {displayUnit(item.unit, t)}
          </p>
        </div>

        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {convertTimeToHHMM(item.completed_at)}
        </span>
      </div>
    </div>
  );
}
