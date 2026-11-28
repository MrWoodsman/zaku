import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { ItemSections } from "@/components/shopping-lists/ItemSections";
import { useUniversalToggleItemMutation } from "@/hooks/useItemMutations";
import { useAllShoppingItemsQuery } from "@/hooks/useItems";
import { ScreenSkeleton } from "@/components/common/ScreenSkeleton";
import { NotFound } from "@/components/common/NotFound";
import { useLanguage } from "@/components/core/LanguageProvider";

export function ShoppingAllScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data: items = [], isLoading, error } = useAllShoppingItemsQuery();
  const universalToggleItemMutation = useUniversalToggleItemMutation();

  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="row" rows={7} />
    );
  if (error)
    return (
      <NotFound
        title={t("shopping.itemsLoadFailedTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  return (
    <div className="shopping-lists-list h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("shopping.combinedList")}
        back={{ label: t("nav.lists"), onClick: () => navigate(ROUTES.SHOPPING_LISTS) }}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-gutter-stable">
        <ItemSections
          items={items}
          listIdOf={(item) => item.list_id}
          onToggle={(item, completed) =>
            universalToggleItemMutation.mutate({ itemId: item.id, completed })
          }
        />
      </div>
    </div>
  );
}
