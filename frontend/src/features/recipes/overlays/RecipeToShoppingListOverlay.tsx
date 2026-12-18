import { useState, useEffect } from "react";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { Input } from "@/shared/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Checkbox } from "@/shared/ui/checkbox";
import { Loader2, ShoppingCart } from "lucide-react";

import { useAddRecipeToListMutation } from "@/features/shopping/hooks/useListMutations";
import { useAllShoppingListsQuery } from "@/features/shopping/hooks/useLists";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { formatAmount, scaleAmount } from "@/shared/utils/scaleIngredients";
import { ServingsStepper } from "@/shared/components/ServingsStepper";
import { ScaledServingsInfo } from "@/features/recipes/components/ScaledServingsInfo";
import { displayUnit } from "@/shared/utils/displayUnit";
import { useLanguage } from "@/shared/providers/LanguageProvider";


interface Ingredient {
  id: string;
  name: string;
  quantity: string | number;
  unit: string;
}

interface RecipeToShoppingListOverlayProps {
  // Controlled: it is opened from the recipe's "more" menu, which must be gone first
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipeName: string;
  ingredients: Ingredient[];
  // Servings the ingredient amounts are written for (null = the recipe doesn't say, nothing to scale)
  baseServings?: number | null;
  // Servings to start with in this window (the ones picked on the recipe screen)
  initialServings?: number | null;
}

export function RecipeToShoppingListOverlay({
  open: isOpen,
  onOpenChange: setIsOpen,
  recipeName,
  ingredients,
  baseServings = null,
  initialServings = null,
}: RecipeToShoppingListOverlayProps) {
  const { t, locale } = useLanguage();
  const navigate = useNavigate();

  // 1. ZAPYTANIA API
  const { data: lists } = useAllShoppingListsQuery(); // Pobieranie Twoich list
  const { mutate: addToList, isPending } = useAddRecipeToListMutation();

  // 2. STANY FORMULARZA
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [newListName, setNewListName] = useState(t("recipes.toList.defaultName", { name: recipeName }));
  const [servings, setServings] = useState<number | null>(initialServings ?? baseServings);
  const [selectedIngIds, setSelectedIngIds] = useState<string[]>([]);

  // Resetujemy zaznaczenia na wszystkie składniki przy każdym otwarciu drawera
  useEffect(() => {
    if (isOpen && ingredients) {
      setTimeout(() => {
        setSelectedIngIds(ingredients.map((i) => i.id));
        setNewListName(t("recipes.toList.defaultName", { name: recipeName }));
        setServings(initialServings ?? baseServings);
      }, 0);
    }
  }, [isOpen, ingredients, recipeName, initialServings, baseServings, t]);

  // The amounts for the servings picked here - what is shown and what lands on the list
  const scaledIngredients = ingredients.map((ing) => ({
    ...ing,
    quantity: scaleAmount(ing.quantity, baseServings, servings) ?? "",
  }));

  // 3. LOGIKA CHECKBOXÓW
  const toggleIngredient = (id: string) => {
    setSelectedIngIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  // 4. WYSYŁANIE
  const handleSubmit = () => {
    const finalIngredients = scaledIngredients.filter((ing) => selectedIngIds.includes(ing.id));

    if (finalIngredients.length === 0) {
      alert(t("recipes.toList.chooseIngredient"));
      return;
    }

    if (mode === "existing" && !selectedListId) {
      alert(t("recipes.toList.chooseList"));
      return;
    }

    if (mode === "new" && !newListName.trim()) {
      alert(t("recipes.toList.enterName"));
      return;
    }

    addToList(
      {
        target: {
          mode,
          list_id: mode === "existing" ? selectedListId : undefined,
          new_list_name: mode === "new" ? newListName.trim() : undefined,
        },
        ingredients: finalIngredients,
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          navigate(ROUTES.SHOPPING_LISTS);
          showSuccessToast(t("recipes.toList.added"));
        },
      },
    );
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      {/* Drawer na wysokość max 90% ekranu, układ Flex, by guzik zawsze był na dole */}
      <DrawerContent
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        className="bg-background border-border max-h-[90dvh] flex flex-col pb-[max(16px,var(--safe-bottom))]"
      >
        <DrawerHeader className="text-left px-4">
          <DrawerTitle className="text-xl flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            {t("recipes.toList.title")}
          </DrawerTitle>
          <DrawerDescription>
            {t("recipes.toList.description")}
          </DrawerDescription>
        </DrawerHeader>

        {/* Zawartość przewijana (Flex-1 + overflow-y-auto) */}
        <div className="flex-1 overflow-y-auto px-4 space-y-6">
          {/* SEKCJA 0: Ile porcji - only when the recipe says how many it is for */}
          {baseServings && servings ? (
            <div className="space-y-3">
              <h3 className="font-medium text-sm text-foreground">{t("recipes.toList.howMany")}</h3>
              <div className="flex items-center gap-1">
                <ServingsStepper value={servings} onChange={setServings} />
                <ScaledServingsInfo
                  baseServings={baseServings}
                  servings={servings}
                  onReset={() => setServings(baseServings)}
                />
              </div>
            </div>
          ) : null}

          {/* SEKCJA 1: Wybór listy */}
          <div className="space-y-3">
            <h3 className="font-medium text-sm text-foreground">{t("recipes.toList.where")}</h3>
            <Select
              value={mode === "existing" ? selectedListId : "new"}
              onValueChange={(val) => {
                if (val === "new") {
                  setMode("new");
                  setSelectedListId("");
                } else {
                  setMode("existing");
                  setSelectedListId(val);
                }
              }}
            >
              <SelectTrigger className="w-full h-12 bg-secondary/30">
                <SelectValue placeholder={t("recipes.toList.chooseListPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new" className="font-bold text-primary py-3">
                  {t("recipes.toList.createNew")}
                </SelectItem>

                {/* DODANE KLAMRY WOKÓŁ lists?.map(...) */}
                {lists?.map((list) => (
                  <SelectItem key={list.id} value={list.id} className="py-3">
                    {list.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {mode === "new" && (
              <Input
                className="h-12 bg-secondary/30"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder={t("recipes.toList.newNamePlaceholder")}
              />
            )}
          </div>

          {/* SEKCJA 2: Wybór składników */}
          <div className="space-y-3 pb-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium text-sm text-foreground">{t("recipes.toList.ingredientsToBuy")}</h3>
              <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded-md">
                {t("recipes.toList.selectedOf", {
                  selected: selectedIngIds.length,
                  total: ingredients.length,
                })}
              </span>
            </div>

            <div className="overflow-hidden rounded-xl bg-card divide-y divide-border/60">
              {scaledIngredients.map((ing) => {
                const isSelected = selectedIngIds.includes(ing.id);
                return (
                  <label
                    key={ing.id}
                    htmlFor={ing.id}
                    className="flex items-center space-x-3 p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
                  >
                    <Checkbox
                      id={ing.id}
                      checked={isSelected}
                      onCheckedChange={() => toggleIngredient(ing.id)}
                      className="w-5 h-5 rounded-md"
                    />
                    <div className="flex-1 flex justify-between items-center text-sm">
                      <span
                        className={
                          isSelected ? "font-medium" : "text-muted-foreground line-through"
                        }
                      >
                        {ing.name}
                      </span>
                      <span
                        className={`font-semibold ${isSelected ? "text-primary" : "text-muted-foreground/50"}`}
                      >
                        {formatAmount(ing.quantity, locale)} {displayUnit(ing.unit, t)}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* SEKCJA DÓŁ - Przycisk zawsze widoczny na samym dole, nie przewija się z listą */}
        <div className="px-4 pt-4 mt-2">
          <Button
            variant="raised"
            onClick={handleSubmit}
            disabled={
              isPending || (mode === "existing" && !selectedListId) || selectedIngIds.length === 0
            }
            className="w-full h-12 text-base font-semibold rounded-xl"
          >
            {isPending ? (
              <Loader2 className="animate-spin w-5 h-5 mr-2" />
            ) : (
              <ShoppingCart className="w-5 h-5 mr-2" />
            )}
            {t("recipes.toList.save")}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
