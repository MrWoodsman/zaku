import { useNavigate } from "react-router-dom";
// UI
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty";
import { Button } from "@/shared/ui/button";
// TYPE
import { type ShoppingListData } from "@shared/types";
import { ListSettingsOverlay } from "@/features/shopping/overlays/ListSettingsOverlay";
import { ListAddOverlay } from "@/features/shopping/overlays/ListAddOverlay";
import { Plus, ShoppingBag, Search } from "lucide-react";
import { ProgressRing } from "@/shared/components/ProgressRing";
import { cn } from "@/shared/lib/utils";
import { useLanguage } from "@/shared/providers/LanguageProvider";

type ShoppingListsListProps = {
  shoppingLists: ShoppingListData[];
  searchInput: string;
  isLoading: boolean;
};

export function ShoppingListsList({
  shoppingLists,
  searchInput,
  isLoading,
}: ShoppingListsListProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (isLoading)
    return (
      <div className="shopping-lists-list h-full px-2 overflow-y-auto scrollbar-gutter-stable pb-[env(safe-area-bottom)]">
        {/* Navbar placeholder */}
        <div className="space-y-2">
          <div className="h-12 w-full bg-foreground/15 animate-pulse rounded-lg" />
          <div className="h-12 w-full bg-foreground/15 animate-pulse rounded-lg" />
          <div className="h-12 w-full bg-foreground/15 animate-pulse rounded-lg" />
          <div className="h-12 w-full bg-foreground/15 animate-pulse rounded-lg" />
        </div>
      </div>
    );

  if (!shoppingLists || shoppingLists.length == 0)
    return <EmptyListPrompt searchInput={searchInput} />;

  // One card, a row per list - the same row as on the dashboard: progress ring, name, "2 z 12
  // kupione", and the list's menu on the right (docs/DESIGN.md)
  return (
    <div className="shopping-lists-list h-full overflow-y-auto px-4 pb-[max(16px,env(safe-area-inset-bottom))] scrollbar-gutter-stable">
      <ul className="overflow-hidden rounded-xl bg-card">
        {shoppingLists.map((el, index) => {
          const total = el.itemsIn;
          const done = el.completedCount;
          const isComplete = total > 0 && done === total;

          return (
            <li key={el.id} className="flex items-stretch pl-4">
              {/* Separator inset from the card's left edge, none above the first row */}
              <div className={cn("flex min-w-0 flex-1 items-stretch", index > 0 && "border-t border-border/60")}>
                <button
                  type="button"
                  onClick={() => navigate(`/shopping/${el.id}`)}
                  className="-ml-4 flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left transition-colors active:bg-muted motion-reduce:transition-none"
                >
                  <ProgressRing done={done} total={total} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-medium">{el.name}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {total === 0
                        ? t("shopping.list.empty")
                        : isComplete
                          ? t("shopping.list.done")
                          : t("shopping.list.progress", { done, total })}
                    </span>
                  </span>
                </button>
                <ListSettingsOverlay listId={el.id} listName={el.name} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function EmptyListPrompt({ searchInput }: { searchInput: string }) {
  const { t } = useLanguage();

  return (
    <div className="h-full w-full px-4 pb-4">
      {searchInput?.length == 0 ? (
        <Empty className="h-full rounded-xl bg-card">
          <EmptyHeader>
            <EmptyMedia className="size-14 rounded-full bg-secondary text-muted-foreground">
              <ShoppingBag className="size-6" />
            </EmptyMedia>
            <EmptyTitle>{t("shopping.list.emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("shopping.list.emptyDescription")}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ListAddOverlay>
              <Button variant="accent" onClick={(e) => e.currentTarget.blur()}>
                {t("shopping.list.addList")} <Plus className="size-4" />
              </Button>
            </ListAddOverlay>
          </EmptyContent>
        </Empty>
      ) : (
        <Empty className="h-full rounded-xl bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search className="size-4" />
            </EmptyMedia>
            <EmptyTitle>{t("shopping.list.nothingFound")}</EmptyTitle>
            <EmptyDescription className="text-balance">
              {t("shopping.list.noMatchPrefix")}
              <span className="font-mono text-primary/40">{searchInput}</span>`
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ListAddOverlay>
              <Button variant="accent" onClick={(e) => e.currentTarget.blur()}>
                {t("shopping.list.addList")} <Plus className="size-4" />
              </Button>
            </ListAddOverlay>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
