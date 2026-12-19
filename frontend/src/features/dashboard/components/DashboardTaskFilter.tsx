import { ChevronDownIcon, LayoutGridIcon, UserIcon, UsersIcon } from "lucide-react";
import type { TaskView } from "@shared/types";
import { FILTER_LABEL_KEYS, FILTER_TYPES } from "@/features/tasks/hooks/useTaskFilter";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

// The same icons as the filter on the tasks screen
const ICONS = { all: LayoutGridIcon, personal: UserIcon, shared: UsersIcon } as const;

interface DashboardTaskFilterProps {
  value: TaskView;
  onChange: (value: TaskView) => void;
}

// Which tasks to show on the home screen. Looks and behaves like the person picker above the
// meals: a small pill with the current choice and a chevron, so it doesn't take the title's room.
export function DashboardTaskFilter({ value, onChange }: DashboardTaskFilterProps) {
  const { t } = useLanguage();
  const Current = ICONS[value];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t(FILTER_LABEL_KEYS[value])}
          // 32px tall; the pseudo-element stretches the tap area to 44px
          className="relative inline-flex h-8 items-center gap-0.5 rounded-full bg-card pr-1.5 pl-1 transition-transform duration-160 ease-snappy after:absolute after:-inset-x-1 after:-inset-y-1.5 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Current className="size-3.5" />
          </span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onChange(next as TaskView)}
        >
          {FILTER_TYPES.map((type) => {
            const Icon = ICONS[type];
            return (
              <DropdownMenuRadioItem key={type} value={type} className="min-h-11 gap-3 py-2 pl-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Icon className="size-3.5" />
                </span>
                <span className="truncate font-medium">{t(FILTER_LABEL_KEYS[type])}</span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
