import type { RecipeItem } from "@shared/types";
import { fetchWithGroup } from "./api";
import { apiErrorMessage } from "@/i18n";

// POBRANIE WSZYSTKICH DOSTPENYCH PRZEPDEISOW DLA GRUPY
export const fetchAllRecipesApi = async (): Promise<RecipeItem[]> => {
  const response = await fetchWithGroup(`/api/v1/recipes/`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.loadFailed"));
  }

  return response.json();
};

// POBIERANIE DETALI WYBRANEGO PRZEPISU
export const fetchRecipeDetailsApi = async (id: string): Promise<RecipeItem> => {
  const response = await fetchWithGroup(`/api/v1/recipes/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.loadFailed"));
  }

  return response.json();
};

// TWORZENIE PRZEPISU
export const createRecipeApi = async (formData: FormData) => {
  const response = await fetchWithGroup(`/api/v1/recipes/`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.addRecipe"));
  }

  return response.json();
};

// AKTUALIZACJA PRZEPISU
export const updateRecipeApi = async ({ id, formData }: { id: string; formData: FormData }) => {
  const response = await fetchWithGroup(`/api/v1/recipes/${id}`, {
    method: "PUT",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.updateRecipe"));
  }

  return response.json();
};

// USUWANIE PRZEPISU
export const deleteRecipeApi = async (id: string) => {
  const response = await fetchWithGroup(`/api/v1/recipes/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.deleteRecipe"));
  }

  return response.json();
};
