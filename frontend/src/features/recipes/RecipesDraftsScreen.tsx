import { useAllRecipesQuery } from "@/features/recipes/hooks/useRecipes";
// Zakładam, że masz już (lub stworzysz) mutację do usuwania. Jeśli nie, odkomentuj i użyj swojej.
// import { useDeleteRecipeMutation } from "@/features/recipes/hooks/useRecipes";
import { Globe, PenBox, Clock, Lock, Search, Trash2, UtensilsCrossedIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import { HoldToConfirmButton } from "@/shared/components/HoldToConfirmButton";
import { ROUTES } from "@/config/routes"; // Dodaj import swoich ścieżek
import type { RecipeItem as RecipeItemType } from "@shared/types";
import { useDeleteRecipeMutation } from "@/features/recipes/hooks/useRecipeMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { formatPortions } from "@/shared/utils/plural";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { ScreenHeader, SearchField } from "@/shared/components/ScreenHeader";
import { useLanguage } from "@/shared/providers/LanguageProvider";


export function RecipesDraftsScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data, isLoading, error } = useAllRecipesQuery();
  const [searchVal, setSearchVal] = useState("");

  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="recipe" />
    );
  if (error || !data)
    return (
      <NotFound
        title={t("recipes.loadFailedTitle")}
        description={t("recipes.loadFailedDescription")}
      />
    );

  const drafts = data?.filter((item) => item.status === "draft") || [];
  const filteredDrafts = drafts.filter((item) =>
    item.name.toUpperCase().includes(searchVal.toUpperCase()),
  );

  return (
    <div className="w-full h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("recipes.drafts.title")}
        back={{ label: t("nav.recipes"), onClick: () => navigate(ROUTES.RECIPES) }}
      >
        <p className="-mt-1 text-sm text-muted-foreground">{t("recipes.drafts.description")}</p>
        <SearchField
          value={searchVal}
          onChange={setSearchVal}
          placeholder={t("recipes.drafts.searchPlaceholder")}
        />
      </ScreenHeader>

      <div className="content flex flex-col px-4 pb-4 gap-3 overflow-y-auto">
        {filteredDrafts.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 p-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-card text-muted-foreground">
              <PenBox size={24} />
            </div>
            <p className="text-sm text-muted-foreground">
              {drafts.length === 0
                ? t("recipes.drafts.noneToFinish")
                : t("recipes.drafts.noResults")}
            </p>
          </div>
        ) : (
          filteredDrafts.map((recipe) => <RecipeItem key={recipe.id} recipe={recipe} />)
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// KOMPONENT POJEDYNCZEGO SZKICU
// ---------------------------------------------------------
function RecipeItem({ recipe }: { recipe: RecipeItemType }) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // ODKOMENTUJ TO JAK ZROBISZ MUTACJĘ DO USUWANIA
  const { mutate: deleteRecipe, isPending: isDeleting } = useDeleteRecipeMutation();

  const handleEdit = () => {
    // Przekazujemy ID przepisu np. przez Search Params (?id=123),
    // żeby Twój RecipeEditorScreen wiedział, że jesteśmy w trybie EDYCJI, a nie tworzenia.
    navigate(`${ROUTES.RECIPES_EDITOR}?id=${recipe.id}`);
  };

  const handleDeleteConfirm = () => {
    deleteRecipe(recipe.id, {
      onSuccess: () => {
        showSuccessToast(t("recipes.deleted", { name: recipe.name }));
      },
    });
  };

  return (
    <>
      <div className="relative flex flex-col gap-3 rounded-xl bg-card p-4">
        <div className="flex justify-between items-start gap-2">
          <h1 className="text-lg font-semibold leading-tight mt-0.5">
            {recipe.name || t("recipes.unnamed")}
          </h1>

          <div className="flex items-center gap-1 shrink-0">
            {recipe.is_global ? (
              <div className="flex size-6 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <Globe size={14} />
              </div>
            ) : (
              <div className="flex size-6 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <Lock size={14} />
              </div>
            )}

            <div className="flex h-6 items-center justify-center rounded-full bg-highlight/15 px-2 text-[11px] font-medium text-highlight">
              {t("recipes.drafts.draft")}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-sm text-foreground/75">
            {recipe.description ? (
              recipe.description
            ) : (
              <span className="italic text-foreground/40">{t("recipes.noDescription")}</span>
            )}
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
            {recipe.time_to_make > 0 ? (
              <h2 className="text-xs font-medium flex items-center gap-1 text-foreground/60 whitespace-nowrap">
                <Clock size={14} /> {recipe.time_to_make} min
              </h2>
            ) : (
              <span className="text-xs italic text-foreground/40 flex items-center gap-1 whitespace-nowrap">
                <Clock size={14} />
                {t("recipes.drafts.noTimeGiven")}
              </span>
            )}

            {/* ILOSC PORCJI */}
            {recipe.servings ? (
              <h2 className="text-xs font-medium flex items-center gap-1 text-foreground/60 whitespace-nowrap">
                <UtensilsCrossedIcon size={14} /> {formatPortions(recipe.servings, t)}
              </h2>
            ) : null}
          </div>
        </div>

        {recipe.image_url ? (
          <div className="w-full aspect-video bg-foreground/10 flex items-center justify-center rounded-md overflow-hidden">
            <img
              src={`${recipe.image_url}`}
              alt={t("recipes.drafts.draftAlt", { name: recipe.name })}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-20 bg-foreground/5 rounded-md flex items-center justify-center text-foreground/40 text-sm border border-foreground/10">
            {t("recipes.drafts.noPhotoYet")}
          </div>
        )}

        {/* DOLNY PASEK Z PRZYCISKAMI AKCJI */}
        <div className="flex gap-2 mt-1">
          <Button variant="outline" className="flex-1 gap-2" onClick={handleEdit}>
            <PenBox size={16} />
            {t("recipes.finishEditing")}
          </Button>

          {/* Hold instead of a confirm modal - same gesture as every other delete */}
          <HoldToConfirmButton
            variant="destructive"
            size="icon"
            duration="delete"
            hint={t("recipes.drafts.holdToDelete")}
            showCountdown={false}
            doneLabel=""
            onConfirm={handleDeleteConfirm}
            disabled={isDeleting} // Blokada podczas usuwania
          >
            <Trash2 size={18} />
          </HoldToConfirmButton>
        </div>
      </div>
    </>
  );
}
