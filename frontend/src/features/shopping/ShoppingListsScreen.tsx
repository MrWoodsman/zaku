import { useState } from "react";
// COMPONENTS
import { ShoppingListsList } from "@/features/shopping/components/ShoppingListsList";
import { ShoppingListsNavbar } from "@/features/shopping/components/ShoppingListsNavbar";
// TYPES
import { AlertCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { useAllShoppingListsQuery } from "@/features/shopping/hooks/useLists";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { useLanguage } from "@/shared/providers/LanguageProvider";

export function ShoppingListsScreen() {
  const { t } = useLanguage();
  const { data, isLoading, error } = useAllShoppingListsQuery();
  const [searchInput, setSearchInput] = useState("");

  if (isLoading)
    return (
      <ScreenSkeleton header="search" shape="card" />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("shopping.listsNotFoundTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  let ToBuySum = 0;
  data.map((list) => (ToBuySum += list.itemsIn - list.completedCount));

  return (
    <div className="w-full h-full flex flex-col">
      <ShoppingListsNavbar
        inputVal={searchInput}
        setInputVal={setSearchInput}
        itemToButSum={ToBuySum}
      />
      {error ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 p-6 text-center">
          <div className="p-4 bg-destructive/20 rounded-full text-destructive">
            <AlertCircle size={32} />
          </div>
          <h3 className="text-lg font-semibold">{t("shopping.somethingWrong")}</h3>
          <p className="text-sm text-neutral-400">
            {t("shopping.checkConnection")}
          </p>
          <Button variant="surface" onClick={() => window.location.reload()}>
            {t("shopping.refresh")}
          </Button>
        </div>
      ) : (
        <ShoppingListsList
          isLoading={isLoading}
          shoppingLists={
            data?.filter((list) => list.name.toUpperCase().includes(searchInput.toUpperCase())) ??
            []
          }
          searchInput={searchInput}
        />
      )}
    </div>
  );
}
