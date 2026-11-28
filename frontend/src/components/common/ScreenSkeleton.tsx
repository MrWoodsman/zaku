import { Skeleton } from "@/components/ui/skeleton";
import { useLanguage } from "@/components/core/LanguageProvider";

// Shapes of the rows a screen is about to show
type RowShape = "card" | "recipe" | "row" | "detail";
// "search" = title + search field under it (lists, recipes), "title" = title + buttons
// (deposit, planner...), "none" = the screen has no header of its own. Same shape as ScreenHeader.
type HeaderShape = "search" | "title" | "none";

interface ScreenSkeletonProps {
  header?: HeaderShape;
  shape?: RowShape;
  rows?: number;
}

// Wait this long before showing anything: most loads are faster, and a placeholder that
// flashes for a few frames reads as a flicker. Pure CSS (delay + fill), so no state or timer.
const SHOW_AFTER_MS = 200;

function HeaderSkeleton({ header }: { header: HeaderShape }) {
  if (header === "none") return null;

  return (
    <div className="space-y-3 px-4 pt-[max(16px,var(--safe-top))] pb-3">
      <div className="flex min-h-10 items-center gap-2">
        <Skeleton className="h-8 w-36" />
        <div className="flex-1" />
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="h-9 w-20 rounded-lg" />
      </div>
      {header === "search" && <Skeleton className="h-10 w-full rounded-xl" />}
    </div>
  );
}

// One row inside a card: shopping list / deposit voucher - a 40px leading circle + two lines
function CardRowSkeleton() {
  return (
    <div className="flex min-h-14 items-center gap-3 px-4 py-2">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

function RowSkeleton({ shape }: { shape: RowShape }) {
  if (shape === "recipe") {
    return (
      <div className="flex gap-3 rounded-xl bg-card p-2">
        <Skeleton className="size-20 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2 py-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    );
  }

  // "row" and "detail" rows are plain bars
  return <Skeleton className="h-14 w-full rounded-xl" />;
}

// Placeholder for a screen that is still loading. Same job as <Loading>, but it shows the
// screen's own layout, so the content arrives into the right place instead of replacing a spinner.
export function ScreenSkeleton({ header = "search", shape = "card", rows = 6 }: ScreenSkeletonProps) {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t("common.loadingStatus")}
      className="h-full animate-in fade-in-0 duration-300 overflow-hidden"
      style={{ animationDelay: `${SHOW_AFTER_MS}ms`, animationFillMode: "both" }}
    >
      <HeaderSkeleton header={header} />

      {shape === "card" ? (
        // Collections are one card with rows (docs/DESIGN.md)
        <div className="px-4">
          <div className="overflow-hidden rounded-xl bg-card">
            {Array.from({ length: rows }, (_, index) => (
              <CardRowSkeleton key={index} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3 px-4">
          {shape === "detail" && <Skeleton className="h-48 w-full rounded-xl" />}
          {Array.from({ length: shape === "detail" ? 3 : rows }, (_, index) => (
            <RowSkeleton key={index} shape={shape} />
          ))}
        </div>
      )}
    </div>
  );
}
