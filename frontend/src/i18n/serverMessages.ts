import type { MessageKey, TranslateVars } from ".";

// The backend answers with Polish messages. For the ones a user can actually see, this maps the
// exact Polish text (or a pattern with captured numbers) to a translation key. Anything not
// listed here falls back to the generic message of the screen that failed.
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
