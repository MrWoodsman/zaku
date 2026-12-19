// TYPES
import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { useItemsCompletedQuery } from "@/features/shopping/hooks/useItems";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { CalendarDaysIcon, ClockCheckIcon, Loader2Icon, Check, XIcon } from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";
import { Button } from "@/shared/ui/button";
import { DatePicker } from "@/shared/components/DatePicker";
import type { HistoryItem } from "@shared/types";
import { convertTimeToHHMM } from "@/features/shopping/utils/convertTimetoHHMM";
import { groupByDay } from "@/features/shopping/utils/groupByDay";
import { displayUnit } from "@/shared/utils/displayUnit";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";

export function ShoppingHistoryScreen() {
  const { t, dateLocale } = useLanguage();
  const navigate = useNavigate();
  const fromLists = Boolean(useLocation().state?.fromLists);
  // yyyy-MM-dd the history starts at; null = from the newest purchase
  const [until, setUntil] = useState<string | null>(null);
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isPlaceholderData,
  } = useItemsCompletedQuery(until);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // After a failed page the retry button takes over, otherwise it would ask in a loop
    if (!sentinelRef.current || !hasNextPage || isPlaceholderData || isFetchNextPageError) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      // The list scrolls inside its own box, so the margin only works with that box as root
      { root: scrollRef.current, rootMargin: "300px" }, // ładuje kolejną paczkę zanim user dojedzie do dołu
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, isPlaceholderData, fetchNextPage]);

  const changeUntil = (day: string | null) => {
    setUntil(day);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  if (isLoading && !until) return <ScreenSkeleton header="title" shape="row" rows={8} />;
  if (error && !data && !until)
    return (
      <NotFound
        title={t("shopping.itemsLoadFailedTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  const items = data?.pages.flatMap((page) => page.items) ?? [];
  const groupedItems = groupByDay(items);
  const oldestDay = data?.pages[0]?.oldestDay;
  const untilLabel = until ? format(parseISO(until), "d MMMM yyyy", { locale: dateLocale }) : "";

  const renderContent = () => {
    // Another date after a failed load, with nothing older to keep on screen
    if (!data) {
      return isLoading ? (
        <div className="flex flex-1 justify-center py-8 text-muted-foreground">
          <Loader2Icon className="size-5 animate-spin" />
        </div>
      ) : (
        <NotFound
          title={t("shopping.itemsLoadFailedTitle")}
          description={t("shopping.loadFailedDescription")}
        />
      );
    }

    if (items.length === 0) {
      return (
        <div className="flex-1 px-4 pb-4">
          <Empty className="h-full rounded-xl bg-card">
            <EmptyHeader>
              <EmptyMedia className="size-14 rounded-full bg-secondary text-muted-foreground">
                <ClockCheckIcon className="size-6" />
              </EmptyMedia>
              <EmptyTitle>
                {t(until ? "shopping.history.emptyUntilTitle" : "shopping.history.emptyTitle")}
              </EmptyTitle>
              <EmptyDescription>
                {t(
                  until
                    ? "shopping.history.emptyUntilDescription"
                    : "shopping.history.emptyDescription",
                )}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {until && (
                <Button variant="accent" className="h-11" onClick={() => changeUntil(null)}>
                  {t("shopping.history.showLatest")}
                </Button>
              )}
            </EmptyContent>
          </Empty>
        </div>
      );
    }

    return (
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto px-4 space-y-6 scrollbar-gutter-stable pb-4 transition-opacity duration-160 ease-snappy motion-reduce:transition-none ${
          isPlaceholderData ? "opacity-50" : ""
        }`}
      >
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
        {isFetchNextPageError && !isFetchingNextPage && (
          <div className="flex justify-center">
            <Button variant="surface" className="h-11" onClick={() => fetchNextPage()}>
              {t("shopping.history.retry")}
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="shopping-lists-list h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("shopping.history.title")}
        back={
          fromLists
            ? { label: t("nav.lists"), onClick: () => navigate(ROUTES.SHOPPING_LISTS) }
            : undefined
        }
        actions={
          oldestDay && (
            <DatePicker
              value={until ? parseISO(until) : undefined}
              onChange={(date) => date && changeUntil(format(date, "yyyy-MM-dd"))}
              minDate={parseISO(oldestDay)}
              disableFuture
              trigger={
                <Button
                  size="icon-lg"
                  variant="surface"
                  aria-label={t("shopping.history.pickDate")}
                  className="relative after:absolute after:-inset-1"
                >
                  <CalendarDaysIcon />
                </Button>
              }
            />
          )
        }
      >
        {until && (
          <button
            type="button"
            onClick={() => changeUntil(null)}
            aria-label={`${t("shopping.history.until", { date: untilLabel })}. ${t("shopping.history.showLatest")}`}
            className="flex h-11 items-center gap-2 rounded-full bg-card pr-3 pl-4 text-sm font-medium transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {t("shopping.history.until", { date: untilLabel })}
            <XIcon className="size-4 text-muted-foreground" />
          </button>
        )}
      </ScreenHeader>

      {/* CONTENT */}
      {renderContent()}
    </div>
  );
}

interface HistoryItemProps {
  item: HistoryItem;
}

export function HistoryItem({ item }: HistoryItemProps) {
  const { t } = useLanguage();

  return (
    // A row inside the day's card - bought things, so a quiet check, not an orange one
    <div className="pl-4">
      <div
        data-row
        className="flex min-h-14 items-center gap-3 border-border/60 py-2 pr-4"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Check className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{item.name}</p>
          {/* Same line as on the list: amount, then who bought it (nothing when unknown) */}
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="shrink-0 tabular-nums">
              {item.quantity} {displayUnit(item.unit, t)}
            </span>
            {item.completed_by_name && item.completed_by_color && (
              <>
                <span aria-hidden="true">·</span>
                <MemberAvatar
                  name={item.completed_by_name}
                  color={item.completed_by_color}
                  className="size-4 text-[9px]"
                />
                <span className="-ml-0.5 truncate">{item.completed_by_name}</span>
              </>
            )}
          </p>
        </div>

        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {convertTimeToHHMM(item.completed_at)}
        </span>
      </div>
    </div>
  );
}
