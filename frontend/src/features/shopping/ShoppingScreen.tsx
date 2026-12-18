import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { ItemAddOverlay } from "@/features/shopping/overlays/ItemAddOverlay";
import { ItemsInListOverlay } from "@/features/shopping/overlays/ItemsInListOverlay";
import { ItemSections } from "@/features/shopping/components/ItemSections";
import { useToggleItemMutation } from "@/features/shopping/hooks/useItemMutations";
import { useShoppingListQuery } from "@/features/shopping/hooks/useLists";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { useDeviceId } from "@/shared/hooks/useDeviceId";
import { markListAsSeenApi } from "@/features/shopping/api/lists";
import { useLanguage } from "@/shared/providers/LanguageProvider";

export function ShoppingScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams() as { id: string };
  const deviceId = useDeviceId();

  const { data, isLoading, error } = useShoppingListQuery(id);
  const toggleItemMutation = useToggleItemMutation(id!);

  // Mark this list as seen by this device whenever it's opened,
  // so the backend can compute how many items are still unseen.
  useEffect(() => {
    markListAsSeenApi(id, deviceId)
      .then(() => console.log("[seen] marked list as seen", { id, deviceId }))
      .catch((error) => console.error("[seen] failed to mark list as seen", error));
  }, [id, deviceId]);

  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="row" rows={7} />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("shopping.contentNotFoundTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  const items = data.items || [];

  return (
    <div className="shopping-lists-list h-full flex flex-col bg-background">
      <ScreenHeader
        title={data.name}
        back={{ label: t("nav.lists"), onClick: () => navigate(ROUTES.SHOPPING_LISTS) }}
        actions={
          <>
            <ItemsInListOverlay listID={id} items={items} />
            <ItemAddOverlay listId={id} />
          </>
        }
      />

      <div className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-gutter-stable">
        <ItemSections
          items={items}
          listIdOf={() => id}
          onToggle={(item, completed) => toggleItemMutation.mutate({ itemId: item.id, completed })}
        />
      </div>
    </div>
  );
}
