import { useAllRecipesQuery } from "@/features/recipes/hooks/useRecipes";
import {
  Globe,
  PenBox,
  Clock,
  Lock,
  Search,
  Trash2,
  FileEdit,
  UtensilsCrossedIcon,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import { ScreenHeader, SearchField } from "@/shared/components/ScreenHeader";
import { HoldToConfirmButton } from "@/shared/components/HoldToConfirmButton";
import { ROUTES } from "@/config/routes";
import type { RecipeItem as RecipeItemType } from "@shared/types";
import { useDeleteRecipeMutation } from "@/features/recipes/hooks/useRecipeMutations";
import { useGroup } from "@/shared/hooks/useGroup";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { formatPortions } from "@/shared/utils/plural";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { useLanguage } from "@/shared/providers/LanguageProvider";


type FilterType = "all" | "draft" | "private" | "global";

export function RecipesAllScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { groupId } = useGroup();
  const { data, isLoading, error } = useAllRecipesQuery();

  // Stany wyszukiwania i filtrów
  const [searchVal, setSearchVal] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  if (isLoading)
    return (
      <ScreenSkeleton header="search" shape="recipe" />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("recipes.loadFailedTitle")}
        description={t("recipes.loadFailedDescription")}
      />
    );
  // 1. Wyciągamy tylko przepisy, których jesteś właścicielem
  const owned = data?.filter((item) => item.group_id === groupId) || [];

  // 2. Filtrowanie po tekście i wybranym filtrze (Szkic / Prywatne / Globalne)
  const filteredRecipes = owned.filter((item) => {
    // Sprawdzanie wyszukiwarki
    const matchesSearch = item.name.toUpperCase().includes(searchVal.toUpperCase());
    if (!matchesSearch) return false;

    // Sprawdzanie aktywnych zakładek
    if (activeFilter === "all") return true;
    if (activeFilter === "draft") return item.status === "draft";
    if (activeFilter === "private") return item.status !== "draft" && !item.is_global;
    if (activeFilter === "global") return item.status !== "draft" && item.is_global;

    return true;
  });

  return (
    <div className="w-full h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("recipes.all.title")}
        back={{ label: t("nav.recipes"), onClick: () => navigate(ROUTES.RECIPES) }}
      >
        <SearchField
          value={searchVal}
          onChange={setSearchVal}
          placeholder={t("recipes.all.searchPlaceholder")}
        />
        {/* Przyciski filtrów (Pills) */}
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 scrollbar-hide">
          <FilterPill
            label={t("recipes.all.filterAll")}
            isActive={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
          />
          <FilterPill
            label={t("recipes.all.filterDrafts")}
            isActive={activeFilter === "draft"}
            onClick={() => setActiveFilter("draft")}
            icon={<FileEdit size={14} />}
          />
          <FilterPill
            label={t("recipes.all.filterPrivate")}
            isActive={activeFilter === "private"}
            onClick={() => setActiveFilter("private")}
            icon={<Lock size={14} />}
          />
          <FilterPill
            label={t("recipes.all.filterGlobal")}
            isActive={activeFilter === "global"}
            onClick={() => setActiveFilter("global")}
            icon={<Globe size={14} />}
          />
        </div>
      </ScreenHeader>

      {/* Lista przepisów */}
      <div className="content flex-1 flex flex-col px-4 pb-4 gap-3 overflow-y-auto">
        {filteredRecipes.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 p-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-card text-muted-foreground">
              <Search size={24} />
            </div>
            <p className="text-sm text-muted-foreground">{t("recipes.all.noResults")}</p>
          </div>
        ) : (
          filteredRecipes.map((recipe) => <RecipeItem key={recipe.id} recipe={recipe} />)
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// KOMPONENT PRZYCISKU FILTRU (PILL)
// ---------------------------------------------------------
function FilterPill({
  label,
  isActive,
  onClick,
  icon,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      // Selected = orange (selection is one of the few places for it), the rest are quiet cards
      className={`flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none ${
        isActive ? "bg-highlight-strong text-white" : "bg-card text-foreground active:bg-muted"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// ---------------------------------------------------------
// KOMPONENT POJEDYNCZEGO PRZEPISU
// ---------------------------------------------------------
function RecipeItem({ recipe }: { recipe: RecipeItemType }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { mutate: deleteRecipe, isPending: isDeleting } = useDeleteRecipeMutation();

  const handleEdit = () => {
    navigate(`${ROUTES.RECIPES_EDITOR}?id=${recipe.id}`);
  };

  const handleDeleteConfirm = () => {
    deleteRecipe(recipe.id, {
      onSuccess: () => {
        showSuccessToast(t("recipes.deleted", { name: recipe.name }));
      },
    });
  };

  const isDraft = recipe.status === "draft";

  return (
    <>
      <div className="relative flex flex-col gap-3 rounded-xl bg-card p-4">
        {/* NAGŁÓWEK I ODZNAKI */}
        <div className="flex justify-between items-start gap-3">
          <h1 className="text-lg font-semibold leading-tight line-clamp-2">
            {recipe.name || t("recipes.unnamed")}
          </h1>

          <div className="flex flex-col items-end gap-1 shrink-0">
            {/* ODZNAKA: SZKIC / PRYWATNY / GLOBALNY */}
            {isDraft ? (
              <Badge variant="draft" icon={<FileEdit size={12} />} label={t("recipes.all.badgeDraft")} />
            ) : recipe.is_global ? (
              <Badge variant="global" icon={<Globe size={12} />} label={t("recipes.all.badgeGlobal")} />
            ) : (
              <Badge variant="private" icon={<Lock size={12} />} label={t("recipes.all.badgePrivate")} />
            )}
          </div>
        </div>

        {/* OPIS I CZAS */}
        <div className="flex flex-col gap-1.5">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {recipe.description || <span className="italic opacity-60">{t("recipes.noDescription")}</span>}
          </p>

          <div className="text-xs font-medium flex flex-wrap items-center gap-x-4 gap-y-1 text-foreground/70 mt-1">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Clock size={14} className="opacity-70" />
              {recipe.time_to_make > 0 ? (
                `${recipe.time_to_make} min`
              ) : (
                <span className="italic opacity-60">{t("recipes.all.noTime")}</span>
              )}
            </div>

            {/* ILOSC PORCJI */}
            {recipe.servings ? (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <UtensilsCrossedIcon size={14} className="opacity-70" />
                {formatPortions(recipe.servings, t)}
              </div>
            ) : null}
          </div>
        </div>

        {/* ZDJĘCIE */}
        {recipe.image_url ? (
          <div className="mt-1 flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-muted">
            <img src={recipe.image_url} alt={recipe.name} className="w-full h-full object-cover" />
          </div>
        ) : null}

        {/* DOLNY PASEK Z PRZYCISKAMI AKCJI */}
        <div className="mt-1 flex gap-2 border-t border-border/60 pt-3">
          <Button
            variant={isDraft ? "default" : "secondary"}
            className="flex-1 gap-2 h-9"
            onClick={handleEdit}
          >
            <PenBox size={16} />
            {isDraft ? t("recipes.finishEditing") : t("recipes.editRecipe")}
          </Button>

          {/* Hold instead of a confirm modal - same gesture as every other delete */}
          <HoldToConfirmButton
            variant="destructive"
            size="icon"
            duration="delete"
            hint={t("recipes.all.holdToDelete")}
            showCountdown={false}
            doneLabel=""
            className="h-9 w-9"
            onConfirm={handleDeleteConfirm}
            disabled={isDeleting}
          >
            <Trash2 size={16} />
          </HoldToConfirmButton>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------
// POMOCNICZY KOMPONENT ODZNAKI (BADGE)
// ---------------------------------------------------------
function Badge({
  variant,
  icon,
  label,
}: {
  variant: "draft" | "global" | "private";
  icon: React.ReactNode;
  label: string;
}) {
  // One quiet chip for every state - the icon and the word tell them apart, not the color
  // (docs/DESIGN.md: no blue / yellow labels). A draft is the one that needs finishing.
  const styles = {
    draft: "bg-highlight/15 text-highlight",
    global: "bg-secondary text-muted-foreground",
    private: "bg-secondary text-muted-foreground",
  };

  return (
    <div
      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[variant]}`}
    >
      {icon}
      {label}
    </div>
  );
}
