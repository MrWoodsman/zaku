// TYPES
import { useEffect, useRef, useState } from "react";
import { ScreenSkeleton } from "@/components/common/ScreenSkeleton";
import { NotFound } from "@/components/common/NotFound";
import { ChevronDownIcon, Loader2Icon, Plus, StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Deposit } from "@shared/types";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { getDepositState } from "@/components/deposit/depositStatus";
import type { MessageKey } from "@/i18n";
import { Button } from "@/components/ui/button";
import { DepositAddOverlay } from "@/components/overlay/deposit/depositAddOverlay";
import { EmptyDepositPrompt } from "@/components/deposit/EmptyDepositPrompt";
import { ShopPreferencesOverlay } from "@/components/overlay/deposit/ShopPreferencesOverlay";
import { DepositCard } from "@/components/deposit/DepositCard";
import { DepositSummary } from "@/components/deposit/DepositSummary";
import { DepositSortPopover } from "@/components/deposit/DepositSortPopover";
import { useDepositSummaryQuery, useDepositsInfiniteQuery } from "@/hooks/useDeposits";
import { useDepositListParams } from "@/hooks/useDepositListParams";
import { useLanguage } from "@/components/core/LanguageProvider";


const FOLDED_KEY = "deposit-folded-sections";

export function DepositVouchersScreen() {
  const { t } = useLanguage();
  const { params, setParams, isDefault } = useDepositListParams();
  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useDepositsInfiniteQuery(params);
  const { data: summary } = useDepositSummaryQuery();

  const sentinelRef = useRef<HTMLDivElement>(null);

  // Folded sections, remembered on this device. Everything starts open.
  const [folded, setFolded] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(FOLDED_KEY) ?? "[]");
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });
  const toggleSection = (key: string) => {
    const next = folded.includes(key) ? folded.filter((k) => k !== key) : [...folded, key];
    setFolded(next);
    localStorage.setItem(FOLDED_KEY, JSON.stringify(next));
  };

  // Progressive loading: next page when the sentinel at the bottom comes into view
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

  // Same as every other screen: the loader / error fill the whole area (header included).
  // Only the first load gets here - a new sort keeps the old list on screen meanwhile.
  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="card" />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("deposit.loadFailedTitle")}
        description={t("deposit.loadFailedDescription")}
      />
    );

  const deposits = data.pages.flatMap((page) => page.items);

  // The backend already orders them valid -> expired -> used; cut that order into sections,
  // each a label over one card with a row per voucher (docs/DESIGN.md)
  const sections: { key: string; labelKey: MessageKey; items: Deposit[] }[] = [];
  for (const deposit of deposits) {
    const state = getDepositState(deposit);
    const key = state === "used" ? "used" : state === "expired" ? "expired" : "usable";
    let section = sections[sections.length - 1];
    if (!section || section.key !== key) {
      section = { key, labelKey: `deposit.sections.${key}` as MessageKey, items: [] };
      sections.push(section);
    }
    section.items.push(deposit);
  }

  const renderContent = () => {
    // Nothing at all (not just filtered out) -> the regular empty state
    if (deposits.length === 0 && params.showUsed) return <EmptyDepositPrompt />;

    return (
      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-[max(16px,env(safe-area-inset-bottom))] scrollbar-gutter-stable">
        <DepositSummary summary={summary} />

        {deposits.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">{t("deposit.noneToUse")}</p>
        )}

        {sections.map((section) => (
          <section key={section.key}>
            {/* The label folds its section - a tap target the full width, 44px tall */}
            <button
              type="button"
              onClick={() => toggleSection(section.key)}
              aria-expanded={!folded.includes(section.key)}
              className="flex min-h-11 w-full items-center gap-2 px-1 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase transition-opacity active:opacity-60 motion-reduce:transition-none"
            >
              {/* No count: the list loads page by page, so it would only count what's loaded */}
              <span className="flex-1">{t(section.labelKey)}</span>
              <ChevronDownIcon
                className={cn(
                  "size-4 transition-transform duration-160 ease-snappy motion-reduce:transition-none",
                  folded.includes(section.key) && "-rotate-90",
                )}
              />
            </button>
            {!folded.includes(section.key) && (
              <div className="overflow-hidden rounded-xl bg-card [&>*:not(:first-child)_[data-row]]:border-t">
                {section.items.map((deposit) => (
                  <DepositCard key={deposit.id} deposit={deposit} />
                ))}
              </div>
            )}
          </section>
        ))}

        <div ref={sentinelRef} className="flex justify-center py-2">
          {isFetchingNextPage && <Loader2Icon className="size-5 animate-spin text-muted-foreground" />}
        </div>
      </div>
    );
  };

  return (
    <div className="deposit-list h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("deposit.title")}
        actions={
          <>
            <ShopPreferencesOverlay>
              <Button size="icon-lg" variant="surface" aria-label={t("deposit.shopPreferences.title")}>
                <StarIcon />
              </Button>
            </ShopPreferencesOverlay>
            <DepositSortPopover params={params} onChange={setParams} isDefault={isDefault} />
            <DepositAddOverlay>
              <Button variant="accent" size="lg" onClick={(e) => e.currentTarget.blur()}>
                {t("deposit.add")} <Plus className="size-4" />
              </Button>
            </DepositAddOverlay>
          </>
        }
      />

      {/* CONTENT */}
      {renderContent()}
    </div>
  );
}
