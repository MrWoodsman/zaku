import { ChevronRightIcon } from "lucide-react";

interface DashboardCardHeaderProps {
  title: string;
  // Where the link leads ("Planer", "Wszystkie") - shown next to the chevron
  actionLabel: string;
  onAction: () => void;
  // Extra controls placed just before the link (e.g. a person picker)
  children?: React.ReactNode;
}

// Header above a dashboard card: a small grey label and a quiet text link to the full screen,
// like section headers in iOS grouped lists. No colored icon tile - the cards below carry the
// content, and orange is kept for what needs attention. One component, so every section matches.
export function DashboardCardHeader({
  title,
  actionLabel,
  onAction,
  children,
}: DashboardCardHeaderProps) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-2 px-1 pb-1.5">
      <h2 className="min-w-0 truncate text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>

      <div className="flex shrink-0 items-center gap-3">
        {children}
        <button
          type="button"
          onClick={onAction}
          // 32px tall; the pseudo-element stretches the tap area to 44px
          className="relative -mr-1 inline-flex h-8 items-center gap-0.5 rounded-lg px-1 text-sm text-muted-foreground transition-opacity after:absolute after:-inset-y-1.5 after:inset-x-0 active:opacity-60 motion-reduce:transition-none"
        >
          {actionLabel}
          <ChevronRightIcon className="size-4 opacity-60" />
        </button>
      </div>
    </div>
  );
}
