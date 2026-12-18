import { LayoutGrid, User, Users } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { TaskView } from "@shared/types";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { FILTER_LABEL_KEYS, FILTER_TYPES } from "@/features/tasks/hooks/useTaskFilter";

const ICONS = { all: LayoutGrid, personal: User, shared: Users } as const;

// Button size (size-8 = 32px) + gap-1 (4px): how far the indicator moves per step.
const STEP_PX = 36;

interface ViewFilterProps {
  value: TaskView;
  onChange: (value: TaskView) => void;
}

export function ViewFilter({ value, onChange }: ViewFilterProps) {
  const { t } = useLanguage();
  const activeIndex = FILTER_TYPES.indexOf(value);

  return (
    <div
      role="radiogroup"
      className="relative inline-flex items-center gap-1 rounded-xl bg-card p-1"
    >
      {/* Sliding highlight: only transform is animated, so it glides between slots */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1 left-1 size-8 rounded-lg bg-highlight shadow-xs transition-transform duration-200 ease-snappy motion-reduce:transition-none"
        style={{ transform: `translateX(${activeIndex * STEP_PX}px)` }}
      />

      {FILTER_TYPES.map((type) => {
        const Icon = ICONS[type];
        const isActive = value === type;

        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={t(FILTER_LABEL_KEYS[type])}
            onClick={() => onChange(type)}
            className={cn(
              "relative z-10 flex size-8 items-center justify-center rounded-lg transition-[transform,color] duration-160 ease-snappy after:absolute after:-inset-x-0.5 after:-inset-y-1.5 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
              isActive
                ? "text-background"
                : "text-foreground/40 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
