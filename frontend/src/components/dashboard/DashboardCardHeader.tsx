import type { LucideIcon } from "lucide-react";
import { MoveUpRightIcon } from "lucide-react";

interface DashboardCardHeaderProps {
  icon: LucideIcon;
  title: string;
  // Where the arrow button leads ("Plan", "Wszystkie"); read out by screen readers, not shown
  actionLabel: string;
  onAction: () => void;
  // Extra controls placed just before the arrow (e.g. a person picker)
  children?: React.ReactNode;
}

// Header of a dashboard section: the same orange icon tile as the screen headers (planner, lists),
// the title, and a small arrow that opens the full screen. The arrow has no text on purpose -
// it leaves the whole width to the title. One component, so every section looks the same.
export function DashboardCardHeader({
  icon: Icon,
  title,
  actionLabel,
  onAction,
  children,
}: DashboardCardHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 pb-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-highlight/10 text-highlight">
          <Icon size={18} />
        </span>
        <h2 className="truncate text-base font-semibold">{title}</h2>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {children}
        <button
          type="button"
          onClick={onAction}
          aria-label={actionLabel}
          // The button is 32px; the pseudo-element stretches the tap area to 44px
          className="relative inline-flex size-8 items-center justify-center rounded-full bg-highlight/10 text-highlight transition-transform duration-160 ease-snappy after:absolute after:-inset-1.5 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <MoveUpRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
