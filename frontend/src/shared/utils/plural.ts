import type { TranslateFn } from "@/i18n";

// "1 porcja", "3 porcje", "5 porcji" / "1 serving", "3 servings" - the plural forms of each
// language live in its dictionary (recipes.servings)
export const formatPortions = (count: number, t: TranslateFn) => t("recipes.servings", { count });
