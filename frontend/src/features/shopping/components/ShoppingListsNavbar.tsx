import { useNavigate } from "react-router-dom";
import { LogsIcon, Plus, ShoppingBagIcon } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { Button } from "@/shared/ui/button";
import { ScreenHeader, SearchField } from "@/shared/components/ScreenHeader";
import { ListAddOverlay } from "@/features/shopping/overlays/ListAddOverlay";
import { useLanguage } from "@/shared/providers/LanguageProvider";

type ShoppingListsNavbarProps = {
  inputVal: string;
  itemToButSum: number;
  setInputVal: (val: string) => void;
};

// Lists screen header: title, history, "everything to buy" (with the count) and "Add", search under it
export function ShoppingListsNavbar({ inputVal, setInputVal, itemToButSum }: ShoppingListsNavbarProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <ScreenHeader
      title={t("nav.lists")}
      actions={
        <>
          <Button
            variant="surface"
            size="icon-lg"
            className="relative after:absolute after:-inset-1"
            aria-label={t("shopping.history.title")}
            // The state gives the history a way back here (as a tab it has none)
            onClick={() => navigate(ROUTES.SHOPPING_HISTORY, { state: { fromLists: true } })}
          >
            <LogsIcon className="size-4" />
          </Button>
          <Button
            variant="surface"
            size="icon-lg"
            className="relative"
            aria-label={t("shopping.allToBuy", { count: itemToButSum })}
            onClick={(e) => {
              e.currentTarget.blur();
              navigate(ROUTES.SHOPPING_ALL);
            }}
          >
            <ShoppingBagIcon className="size-4" />
            {itemToButSum > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-highlight px-1 text-[10px] leading-none font-semibold text-white tabular-nums">
                {itemToButSum}
              </span>
            )}
          </Button>
          <ListAddOverlay>
            <Button variant="accent" size="lg" onClick={(e) => e.currentTarget.blur()}>
              {t("common.add")} <Plus className="size-4" />
            </Button>
          </ListAddOverlay>
        </>
      }
    >
      <SearchField value={inputVal} onChange={setInputVal} placeholder={t("shopping.search")} />
    </ScreenHeader>
  );
}
