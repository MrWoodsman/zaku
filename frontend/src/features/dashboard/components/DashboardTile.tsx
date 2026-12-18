import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface DashboardTileProps {
  icon: LucideIcon;
  label: string;
  // The big thing: an amount, a count, a dish
  value: React.ReactNode;
  // One quiet line under the value
  detail?: React.ReactNode;
  onClick: () => void;
  // Filled orange - only for something that needs attention today (see DashboardDeposits)
  urgent?: boolean;
  // Smaller value for text (a dish name) instead of a number
  textValue?: boolean;
  className?: string;
}

// A home-screen tile, like an iOS widget: a small label, one big value, one line of detail.
// The value is the biggest thing on it, never the label.
export function DashboardTile({
  icon: Icon,
  label,
  value,
  detail,
  onClick,
  urgent = false,
  textValue = false,
  className,
}: DashboardTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-28 min-w-0 flex-col items-start rounded-xl p-4 text-left transition-transform duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
        urgent ? "bg-highlight-strong text-white" : "bg-card",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          urgent ? "text-white/85" : "text-muted-foreground",
        )}
      >
        <Icon className="size-3.5" aria-hidden="true" />
        {label}
      </span>

      <span
        className={cn(
          "mt-auto block w-full pt-3",
          textValue
            ? "line-clamp-2 text-base leading-snug font-semibold"
            : "text-3xl leading-none font-semibold tracking-[-0.03em] tabular-nums",
        )}
      >
        {value}
      </span>

      {detail && (
        <span
          className={cn(
            "mt-1 block w-full truncate text-xs",
            urgent ? "text-white/85" : "text-muted-foreground",
          )}
        >
          {detail}
        </span>
      )}
    </button>
  );
}
