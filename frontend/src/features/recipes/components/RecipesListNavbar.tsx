import { useNavigate } from "react-router-dom";
import { Funnel, MoreVerticalIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ScreenHeader, SearchField } from "@/shared/components/ScreenHeader";
import { RecipeAddOverlay } from "@/features/recipes/overlays/RecipeAddOverlay";
import { ROUTES } from "@/config/routes";
import { useLanguage } from "@/shared/providers/LanguageProvider";

type RecipesListsNavbarProps = {
  inputVal: string;
  setInputVal: (val: string) => void;
  draftsCount?: number;
};

// Recipes header: title, the menu (new recipe, drafts, all of yours), search under it
export function RecipesListNavbar({ inputVal, setInputVal, draftsCount }: RecipesListsNavbarProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <ScreenHeader
      title={t("nav.recipes")}
      actions={
        <RecipeAddOverlay
          onAddNew={() => navigate(ROUTES.RECIPES_EDITOR)}
          onOpenDrafts={() => navigate(ROUTES.RECIPES_DRAFTS)}
          onOpenAll={() => navigate(ROUTES.RECIPES_ALL_MY)}
          draftsCount={draftsCount}
        >
          <Button
            variant="surface"
            size="icon-lg"
            aria-label={t("nav.more")}
            onClick={(e) => e.currentTarget.blur()}
          >
            <MoreVerticalIcon className="size-4" />
          </Button>
        </RecipeAddOverlay>
      }
    >
      <SearchField
        value={inputVal}
        onChange={setInputVal}
        placeholder={t("shopping.search")}
        // Filters aren't wired up yet - the button stays where it was
        trailing={
          <button
            type="button"
            className="-mr-1 flex size-8 items-center justify-center rounded-lg text-muted-foreground"
          >
            <Funnel className="size-4" />
          </button>
        }
      />
    </ScreenHeader>
  );
}
