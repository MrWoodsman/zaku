import { RecipesListNavbar } from "@/features/recipes/components/RecipesListNavbar";
import { ROUTES } from "@/config/routes";
import { useAllRecipesQuery } from "@/features/recipes/hooks/useRecipes";
import type { RecipeItem } from "@shared/types";
import {
  ChefHat,
  CrownIcon,
  Edit,
  Globe,
  Trash2,
  UtensilsCrossedIcon,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
// NEW
import { MoreVertical, Clock, Search as SearchIcon, Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Card, CardContent } from "@/shared/ui/card";
import { useGroup } from "@/shared/hooks/useGroup";
import { ConfirmModal } from "@/features/recipes/components/ConfirmModal";
import { useDeleteRecipeMutation } from "@/features/recipes/hooks/useRecipeMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { NotFound } from "@/shared/components/NotFound";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { formatPortions } from "@/shared/utils/plural";
import { useLanguage } from "@/shared/providers/LanguageProvider";


export function RecipesScreen() {
  const { t } = useLanguage();
  // STAN MODALA
  const [recipeToDelete, setRecipeToDelete] = useState<RecipeItem | null>(null);
  const { mutate: deleteRecipe, isPending: isDeleting } =
    useDeleteRecipeMutation();

  const { data, isLoading, error } = useAllRecipesQuery();
  const [searchVal, setSearchVal] = useState("");

  const draftsCount =
    data?.filter((recipe) => recipe.status === "draft").length || 0;

  const published = data?.filter((item) => item.status === "published") || [];
  const displayedRecipes = published.filter((item) =>
    item.name.toUpperCase().includes(searchVal.toUpperCase()),
  );

  if (isLoading) return <ScreenSkeleton header="search" shape="recipe" />;
  if (error || !data)
    return (
      <NotFound
        title={t("recipes.loadFailedTitle")}
        description={t("recipes.loadFailedDescription")}
      />
    );

  return (
    <>
      <div className="w-full h-full flex flex-col">
        <RecipesListNavbar
          inputVal={searchVal}
          setInputVal={setSearchVal}
          draftsCount={draftsCount}
        />

        <div className="content flex-1 flex flex-col px-4 pb-4 gap-3 overflow-y-scroll">
          {displayedRecipes.length > 0 ? (
            displayedRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                setRecipeToDelete={setRecipeToDelete}
              />
            ))
          ) : (
            <RecipesNoFound isSearching={searchVal.trim().length > 0} />
          )}
        </div>
      </div>
      {/* MODAL POTWIERDZENIA USUNIĘCIA */}
      <ConfirmModal
        isOpen={!!recipeToDelete}
        onOpenChange={(isOpen) => {
          if (!isOpen) setRecipeToDelete(null);
        }}
        title={t("recipes.deleteTitle")}
        description={t("recipes.deleteDescription", { name: recipeToDelete?.name ?? "" })}
        confirmText={isDeleting ? t("recipes.deleting") : t("recipes.deleteConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          if (!recipeToDelete) return;

          deleteRecipe(recipeToDelete.id, {
            onSuccess: () => {
              setRecipeToDelete(null);
              showSuccessToast(t("recipes.deleted", { name: recipeToDelete.name }));
            },
          });
        }}
      />
    </>
  );
}

function RecipeCard({
  recipe,
  setRecipeToDelete,
}: {
  recipe: RecipeItem;
  setRecipeToDelete: (recipe: RecipeItem) => void;
}) {
  const { t } = useLanguage();
  const { groupId } = useGroup();
  const navigate = useNavigate();

  return (
    <Card
      key={recipe.id}
      onClick={() => navigate(ROUTES.RECIPES_VIEW(recipe.id))}
      className="group relative flex shrink-0 cursor-pointer flex-col overflow-hidden rounded-xl border-0 bg-card pt-0 pb-0 ring-0 transition-transform duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {/* SEKCJA ZDJĘCIA (Przeniesiona na górę dla lepszego efektu) */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {recipe.image_url ? (
          <img
            src={recipe.image_url || ""}
            alt={t("recipes.photoAlt", { name: recipe.name })}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col gap-2 items-center justify-center text-muted-foreground">
            <ChefHat size={48} className="opacity-40" />
            <h2 className="font-semibold">{t("recipes.noPhoto")}</h2>
          </div>
        )}

        {/* Global Badge nałożony ładnie na zdjęcie */}
        <div className="badge-pos absolute top-2 left-2 flex gap-2">
          {!!recipe.is_global && (
            <div className="flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 backdrop-blur-sm">
              <Globe className="text-white" size={14} />
              <span className="text-[11px] font-medium text-white">
                {t("recipes.badgeGlobal")}
              </span>
            </div>
          )}
          {recipe.group_id == groupId && (
            <div className="flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 backdrop-blur-sm">
              <CrownIcon className="text-white" size={14} />
              <span className="text-[11px] font-medium text-white">
                {t("recipes.badgeYours")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SEKCJA TEKSTU I AKCJI */}
      <CardContent className="p-4 pt-0 flex flex-col grow gap-2">
        {/* Nagłówek: Tytuł + Przycisk opcji */}
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-semibold text-lg leading-tight line-clamp-2">
            {recipe.name}
          </h3>

          {/* Menu 3 kropki (Dropdown) */}
          {/* UWAGA: e.stopPropagation() jest tu kluczowe, żeby kliknięcie w kropki nie przeniosło nas do przepisu! */}
          <div onClick={(e) => e.stopPropagation()} className="-mt-1 -mr-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                >
                  <MoreVertical size={18} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {recipe.group_id == groupId && (
                  <>
                    <DropdownMenuItem
                      onClick={() =>
                        navigate(`${ROUTES.RECIPES_EDITOR}?id=${recipe.id}`)
                      }
                    >
                      <Edit size={16} />
                      {t("recipes.editRecipe")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        setRecipeToDelete(recipe);
                      }}
                      className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                    >
                      <Trash2 size={16} />
                      {t("recipes.deleteConfirm")}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Opis */}
        <p className="text-sm text-muted-foreground line-clamp-2 grow">
          {recipe.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground mt-1">
          {/* Czas przygotowania */}
          <div className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 mt-1">
            <Clock size={16} className="text-muted-foreground" />
            <span>{recipe.time_to_make} min</span>
          </div>

          {/* ILOSC PORCJI */}
          {recipe?.servings ? (
            <div className="flex items-center gap-1.5 text-sm font-medium text-foreground/80 mt-1">
              <UtensilsCrossedIcon
                size={15}
                className="text-muted-foreground"
              />
              <span>{formatPortions(recipe.servings, t)}</span>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function RecipesNoFound({ isSearching }: { isSearching: boolean }) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-1 p-4 min-h-[50vh]">
      <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-card text-muted-foreground">
        {isSearching ? (
          <SearchIcon className="size-6" />
        ) : (
          <ChefHat className="size-6" />
        )}
      </div>
      {isSearching ? (
        <>
          <p className="text-lg font-medium">{t("recipes.noResultsTitle")}</p>
          <p className="text-sm text-muted-foreground">
            {t("recipes.noResultsHint")}
          </p>
        </>
      ) : (
        <>
          <p className="text-lg font-medium">{t("recipes.emptyTitle")}</p>
          <p className="mb-4 text-sm text-muted-foreground">
            {t("recipes.emptyHint")}
          </p>
          <Button
            variant="accent"
            onClick={() => navigate(ROUTES.RECIPES_EDITOR)}
          >
            {t("recipes.addRecipe")} <Plus className="size-4" />
          </Button>
        </>
      )}
    </div>
  );
}
