import { useNavigate } from "react-router-dom";
// ROUTES
import { ROUTES } from "@/config/routes";
// ICONS
import { Plus, Search, ShoppingBagIcon } from "lucide-react";
// UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ButtonGroup } from "@/components/ui/button-group";
// COMPONENTS
import { ListAddOverlay } from "../overlay/lists/ListAddOverlay";
import { useLanguage } from "@/components/core/LanguageProvider";


type ShoppingListsNavbarProps = {
  inputVal: string;
  itemToButSum: number;
  setInputVal: (val: string) => void;
};

export function ShoppingListsNavbar({
  inputVal,
  setInputVal,
  itemToButSum,
}: ShoppingListsNavbarProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="search-container flex gap-2 px-2 pt-[max(8px,var(--safe-top))]">
      <ButtonGroup aria-label="Button group" className="w-full">
        <ButtonGroup className="w-full">
          <Button variant={"outline"} size={"icon"}>
            <Search className="size-4" />{" "}
          </Button>
          <Input
            type="text"
            value={inputVal}
            onInput={(e) => setInputVal(e.currentTarget.value)}
            placeholder={t("shopping.search")}
          />
        </ButtonGroup>
        <div className="flex gap-2">
          <Button
            className="relative"
            variant="secondary"
            onClick={(e) => {
              e.currentTarget.blur();
              navigate(ROUTES.SHOPPING_ALL);
            }}
          >
            <ShoppingBagIcon className="size-4" />
            <div className="absolute -bottom-1 -left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-highlight px-1 text-[10px] leading-none font-medium text-highlight-foreground">
              {itemToButSum}
            </div>
          </Button>
          <ListAddOverlay>
            <Button variant="accent" onClick={(e) => e.currentTarget.blur()}>
              {t("common.add")} <Plus className="size-4" />
            </Button>
          </ListAddOverlay>
        </div>
      </ButtonGroup>
    </div>
  );
}
