import type { MessageKey, TranslateVars } from ".";

// Every error the backend sends carries a `code` (and sometimes `params` for placeholders), next
// to its Polish `message`. The code picks the translation, so rewording a message on the server
// never breaks anything. English texts: locales/en/errors.json -> "server".
export const SERVER_CODES: Record<string, MessageKey> = {
  NO_GROUP: "errors.server.noGroup",
  UNKNOWN_GROUP: "errors.server.unknownGroup",
  ENTER_GROUP_CODE: "errors.server.enterGroupCode",
  GROUP_CODE_TAKEN: "errors.server.groupCodeTaken",
  INVALID_GROUP_CODE: "errors.server.groupCodeFormat", // params: min, max
  LIST_NOT_FOUND: "errors.server.listNotFound",
  ITEM_NOT_FOUND: "errors.server.itemNotFound",
  SHOP_NOT_FOUND: "errors.server.shopNotFound",
  RECIPE_NOT_FOUND: "errors.server.recipeNotFound",
  PERSON_NOT_FOUND: "errors.server.personNotFound",
  MEAL_NOT_FOUND: "errors.server.mealNotFound",
  DEPOSIT_NOT_FOUND: "errors.server.depositNotFound",
  NOT_FOUND: "errors.server.notFound",
  NAME_REQUIRED: "errors.server.nameRequired",
  NAME_TOO_LONG: "errors.server.nameTooLong",
  INVALID_NAME: "errors.server.invalidName",
  INVALID_COLOR: "errors.server.invalidColor",
  INVALID_DATE_RANGE: "errors.server.invalidDateRange",
  INVALID_DATE: "errors.server.invalidDate",
  INVALID_EXPIRY_DATE: "errors.server.invalidExpiryDate",
  INVALID_DEPOSIT_VALUE: "errors.server.invalidDepositValue",
  INVALID_CURRENCY: "errors.server.invalidCurrency",
  INVALID_STATUS: "errors.server.invalidStatus",
  INVALID_MEAL: "errors.server.invalidMeal",
  INVALID_MEAL_SLOTS: "errors.server.invalidMealSlots",
  INVALID_SERVINGS: "errors.server.invalidServings",
  MEAL_NEEDS_NAME: "errors.server.mealNeedsName",
  INVALID_RECIPE_DATA: "errors.server.invalidRecipeData",
  MISSING_INGREDIENTS: "errors.server.missingIngredients",
  NO_PHOTO: "errors.server.noPhoto",
  CODE_NOT_FOUND: "errors.server.codeNotFound",
  TASK_NOT_FOUND: "errors.server.taskNotFound",
  TASK_NEEDS_TITLE: "errors.server.taskNeedsTitle",
  DESCRIPTION_TOO_LONG: "errors.server.descriptionTooLong",
  INVALID_VISIBILITY: "errors.server.invalidVisibility",
  INVALID_TIME: "errors.server.invalidTime",
  TASK_NEEDS_OWNER: "errors.server.taskNeedsOwner",
  TASK_NOT_OWNER: "errors.server.taskNotOwner",
  INVALID_VIEW: "errors.server.invalidView",
  INVALID_REQUEST: "errors.server.invalidRequest",
  SERVER_ERROR: "errors.server.serverError",
};

// Older fallback for a response without a `code`: maps the exact Polish text (or a pattern with
// captured numbers) to a translation key. Anything not listed falls back to the generic message
// of the screen that failed.
export const SERVER_MESSAGES: {
  match: string | RegExp;
  key: MessageKey;
  vars?: (groups: string[]) => TranslateVars;
}[] = [
  { match: "Brak ID grupy", key: "errors.server.noGroup" },
  { match: "Nieznana grupa", key: "errors.server.unknownGroup" },
  { match: "Nie ma takiej grupy", key: "errors.server.unknownGroup" },
  { match: "Podaj kod grupy", key: "errors.server.enterGroupCode" },
  { match: "Taki kod już istnieje", key: "errors.server.groupCodeTaken" },
  {
    match: /^Kod grupy musi mieć (\d+)-(\d+) znaków/,
    key: "errors.server.groupCodeFormat",
    vars: ([, min, max]) => ({ min, max }),
  },
  { match: "Nie znaleziono listy", key: "errors.server.listNotFound" },
  { match: "Nie znaleziono produktu", key: "errors.server.itemNotFound" },
  { match: "Nie znaleziono sklepu", key: "errors.server.shopNotFound" },
  { match: "Nie znaleziono przepisu", key: "errors.server.recipeNotFound" },
  { match: "Nie znaleziono przepisu lub brak uprawnień", key: "errors.server.recipeNotFound" },
  { match: "Nie znaleziono osoby", key: "errors.server.personNotFound" },
  { match: "Nie znaleziono posiłku", key: "errors.server.mealNotFound" },
  { match: "Nie znaleziono kuponu", key: "errors.server.depositNotFound" },
  { match: "Nie znaleziono", key: "errors.server.notFound" },
  { match: "Nazwa jest wymagana", key: "errors.server.nameRequired" },
  { match: "Nazwa pusta", key: "errors.server.nameRequired" },
  { match: "Zbyt długa nazwa", key: "errors.server.nameTooLong" },
  { match: "Nieprawidłowe imię", key: "errors.server.invalidName" },
  { match: "Nieprawidłowy kolor", key: "errors.server.invalidColor" },
  { match: "Nieprawidłowy zakres dat", key: "errors.server.invalidDateRange" },
  { match: "Nieprawidłowa data", key: "errors.server.invalidDate" },
  { match: "Nieprawidłowa data ważności", key: "errors.server.invalidExpiryDate" },
  { match: "Nieprawidłowa wartość kaucji", key: "errors.server.invalidDepositValue" },
  { match: "Nieprawidłowa waluta", key: "errors.server.invalidCurrency" },
  { match: "Nieprawidłowy status", key: "errors.server.invalidStatus" },
  { match: "Nieprawidłowy posiłek", key: "errors.server.invalidMeal" },
  { match: "Podaj nazwę posiłku lub wybierz przepis", key: "errors.server.mealNeedsName" },
  { match: "Błędny format składników lub kroków", key: "errors.server.invalidRecipeData" },
  { match: "Błędny format składników lub celu", key: "errors.server.invalidRecipeData" },
  {
    match: "Brak wymaganych danych lub pusta lista składników",
    key: "errors.server.missingIngredients",
  },
  { match: "Nie przesłano zdjecia", key: "errors.server.noPhoto" },
  { match: "Nie odnaleziono kodu na zdjęciu.", key: "errors.server.codeNotFound" },
  { match: "Błąd serwera", key: "errors.server.serverError" },
  { match: "Błąd", key: "errors.server.serverError" },
];
