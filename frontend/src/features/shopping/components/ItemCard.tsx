import { memo, useEffect, useRef, useState } from "react";
import { Checkbox } from "@/shared/ui/checkbox";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { ItemSettingsOverlay } from "@/features/shopping/overlays/ItemSettingsOverlay";
import { cn } from "@/shared/lib/utils";
import type { ShoppingItem } from "@shared/types";
import { displayUnit } from "@/shared/utils/displayUnit";
import { useLanguage } from "@/shared/providers/LanguageProvider";

export interface ItemCardProps {
  listId: string;
  item: ShoppingItem & { list_name?: string };
  onToggle: (completed: boolean) => void;
}

// How long the tick stays visible in place before the item moves to the other section - long
// enough to see that the tap worked, short enough not to feel slow
const MOVE_DELAY_MS = 250;

// One product as a row inside a list card (see ItemSections): tap anywhere on the left to tick
// it off, the menu on the right. The separator sits on [data-row], so it starts after the
// card's left padding instead of running edge to edge.
// memo: ticking one item re-renders the list, but only that row needs to redraw. onToggle is a
// new function each time yet always does the same thing for this item, so it's not compared.
export const ItemCard = memo(
  function ItemCard({ listId, item, onToggle }: ItemCardProps) {
    const { t } = useLanguage();
    // Shown at once on tap; the real change follows after MOVE_DELAY_MS
    const [pending, setPending] = useState<boolean | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(
      () => () => {
        if (timer.current) clearTimeout(timer.current);
      },
      [],
    );

    const checked = pending ?? item.completed;

    // The tick stays until the list itself says so. Clearing it right after onToggle made the
    // row flash back to unticked for a frame or two (the list update is async), which read as a
    // stutter just before the row folded away. If the change fails and the list rolls back,
    // the row shows the real state again.
    useEffect(() => {
      if (pending !== null && item.completed === pending) setPending(null);
    }, [item.completed, pending]);

    const toggle = () => {
      const next = !checked;
      setPending(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        onToggle(next);
        // Safety net: an error rolls the list back without changing item.completed
        timer.current = setTimeout(() => setPending(null), 4000);
      }, MOVE_DELAY_MS);
    };

    return (
      <div className="pl-4">
        <div data-row className="flex items-stretch border-border/60">
          <button
            type="button"
            onClick={toggle}
            aria-pressed={checked}
            className="-ml-4 flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2.5 pl-4 text-left select-none transition-colors active:bg-muted motion-reduce:transition-none"
          >
            <Checkbox
              checked={checked}
              tabIndex={-1}
              aria-hidden="true"
              className="pointer-events-none size-5 shrink-0 border-foreground/25 bg-foreground/2.5"
            />
            <span className="flex min-w-0 flex-col">
              <span
                className={cn(
                  "truncate text-sm font-medium transition-colors duration-200",
                  checked && "text-muted-foreground line-through",
                )}
              >
                {item.name}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {item.quantity} {displayUnit(item.unit, t)}
                </span>

                {/* Only on the combined screen, where items come from several lists */}
                {item.list_name && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.list_name}</span>
                  </>
                )}

                {/* Who bought it - nothing when that isn't known */}
                {item.completed && item.completed_by_name && item.completed_by_color && (
                  <>
                    <span aria-hidden="true">·</span>
                    <MemberAvatar
                      name={item.completed_by_name}
                      color={item.completed_by_color}
                      className="size-4 text-[9px]"
                    />
                    <span className="-ml-0.5 truncate">
                      {item.completed_by_name}
                    </span>
                  </>
                )}
              </span>
            </span>
          </button>

          <ItemSettingsOverlay listId={listId} item={item} />
        </div>
      </div>
    );
  },
  (prev, next) => prev.item === next.item && prev.listId === next.listId,
);
