import { ChevronLeftIcon, SearchIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface ScreenHeaderProps {
  title: string;
  // A sub-screen: "‹ Listy" above the title, leading back to the parent screen
  back?: { label: string; onClick: () => void };
  // Buttons on the right of the title (Button variant="surface" / one "accent")
  actions?: React.ReactNode;
  // Under the title, e.g. a SearchField
  children?: React.ReactNode;
  className?: string;
}

// The header of every screen except the dashboard: a large title like Settings, actions on the
// same row, a search field under it. No colored icon tile (see docs/DESIGN.md).
export function ScreenHeader({ title, back, actions, children, className }: ScreenHeaderProps) {
  return (
    <header
      className={cn(
        "shrink-0 space-y-3 bg-background px-4 pt-[max(16px,var(--safe-top))] pb-3",
        className,
      )}
    >
      {back && (
        <button
          type="button"
          onClick={back.onClick}
          className="-mb-1 -ml-2 flex h-11 items-center gap-0.5 rounded-lg px-2 text-sm text-muted-foreground transition-opacity active:opacity-60 motion-reduce:transition-none"
        >
          <ChevronLeftIcon className="size-4" /> {back.label}
        </button>
      )}
      <div className="flex min-h-10 items-center gap-2">
        <h1 className="line-clamp-2 min-w-0 flex-1 text-3xl font-semibold tracking-tight break-words">{title}</h1>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

// Search on a screen: a card-colored field with the icon inside, no border
export function SearchField({
  value,
  onChange,
  placeholder,
  trailing,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  // e.g. a filter button inside the field, on the right
  trailing?: React.ReactNode;
}) {
  return (
    <label className="flex h-10 items-center gap-2 rounded-xl bg-card px-3 text-muted-foreground">
      <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
      />
      {trailing}
    </label>
  );
}
