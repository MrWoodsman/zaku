import { ChevronDownIcon, UsersIcon } from "lucide-react";
import type { PlannerPerson } from "@shared/types";
import { useLanguage } from "@/components/core/LanguageProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { avatarColors } from "@/utils/avatarColors";

interface DashboardPersonPickerProps {
  people: PlannerPerson[];
  // null = everyone
  person: PlannerPerson | null;
  onSelect: (id: string | null) => void;
}

// Whose meals to show. Only picking: adding / editing people stays in the planner.
// The trigger is just the person's avatar (or a "people" icon for everyone) and a chevron,
// so it doesn't take the title's room. Nothing to choose between until there are two people.
export function DashboardPersonPicker({ people, person, onSelect }: DashboardPersonPickerProps) {
  const { t } = useLanguage();

  if (people.length < 2) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("planner.person.whose")}
          // 32px tall; the pseudo-element stretches the tap area to 44px
          className="relative inline-flex h-8 items-center gap-0.5 rounded-full border border-border bg-secondary/50 pr-1.5 pl-1 transition-transform duration-160 ease-snappy after:absolute after:-inset-x-1 after:-inset-y-1.5 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
          // What's listed is what the button shows: the person's color, or neutral for everyone
          style={
            person
              ? {
                  backgroundColor: `color-mix(in oklab, ${person.color} 18%, transparent)`,
                  borderColor: `color-mix(in oklab, ${person.color} 55%, transparent)`,
                }
              : undefined
          }
        >
          {person ? (
            <Avatar size="sm">
              <AvatarFallback style={avatarColors(person.color)}>{person.name[0]}</AvatarFallback>
            </Avatar>
          ) : (
            <span className="flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UsersIcon className="size-3.5" />
            </span>
          )}
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        <DropdownMenuRadioGroup
          value={person?.id ?? "all"}
          onValueChange={(value) => onSelect(value === "all" ? null : value)}
        >
          <DropdownMenuRadioItem value="all" className="min-h-11 gap-3 py-2 pl-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UsersIcon className="size-3.5" />
            </span>
            <span className="truncate font-medium">{t("planner.everyone")}</span>
          </DropdownMenuRadioItem>

          {people.map((p) => (
            <DropdownMenuRadioItem key={p.id} value={p.id} className="min-h-11 gap-3 py-2 pl-2">
              <Avatar size="sm">
                <AvatarFallback style={avatarColors(p.color)}>{p.name[0]}</AvatarFallback>
              </Avatar>
              <span className="truncate font-medium">{p.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
