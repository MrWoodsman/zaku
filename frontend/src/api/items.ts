import type { AggregateShoppingItem, HistoryItem } from "@shared/types";
import { fetchWithGroup } from "./api";
import { apiErrorMessage, tNow } from "@/i18n";

// POBIERANIE UKONCZONYCH PRZEDMIOTÓW (stronami)
export interface CompletedItemsPage {
  items: HistoryItem[];
  nextCursor: string | null;
}

export const fetchCompletedItems = async (
  cursor?: string | null,
): Promise<CompletedItemsPage> => {
  const url = cursor
    ? `/api/v1/items/completed?cursor=${encodeURIComponent(cursor)}`
    : "/api/v1/items/completed";
  const response = await fetchWithGroup(url);

  if (!response.ok) throw new Error(tNow("errors.api.fetch"));

  return response.json();
};

// ZMIANA STANU PRZEDMIOTU
export const toggleItemApi = async (itemId: string, completed: boolean) => {
  const response = await fetchWithGroup(`/api/v1/items/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.update"));
  }

  return response.json();
};

// UNIWERSALNA ZMIANA STANU PRZEDMIOTU
export const universalToggleItemApi = async (itemId: string, completed: boolean) => {
  const response = await fetchWithGroup(`/api/v1/items/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.updateStatus"));
  }

  return response.json();
};

// DODAWNIE PRZEDMIOTÓW (Zostaje w podkategorii list!)
export const addItemApi = async (
  listId: string,
  name: string,
  quantity: number,
  unit: string,
  deviceId: string,
) => {
  const response = await fetchWithGroup(`/api/v1/lists/${listId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, quantity, unit, deviceId }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.addItem"));
  }

  return response.json();
};

// USUWANIE PRZEDMIOTÓW
export const deleteItemApi = async (itemId: string) => {
  const response = await fetchWithGroup(`/api/v1/items/${itemId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.deleteItem"));
  }

  return response.json();
};

// AKTUALIZACJA PRZEDMIOTÓW
export const updateItemApi = async (
  itemId: string,
  data: { name: string; quantity: number; unit: string; completed: boolean },
) => {
  const response = await fetchWithGroup(`/api/v1/items/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.saveFailed"));
  }
  return response.json();
};

// POBIERANIE WSZYSTKICH PRZEDMIOTÓW DLA GRUPY
export const fetchAllShoppingItemsApi = async (): Promise<AggregateShoppingItem[]> => {
  const response = await fetchWithGroup(`/api/v1/items`);
  if (!response.ok) throw new Error(tNow("errors.api.fetchAllItems"));

  return response.json();
};

// === ZMIANY DLA CAŁYCH LIST ===

// ZAZNACZENIE WSZYSTKICH PRODUKTOW
export const markAllItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/mark-all`, {
    method: "PUT",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.update"));
  }
};

// ODZNACZNEIE WSZYSTKICH PRODUKTOW
export const resetAllItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/reset-all`, {
    method: "PUT",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.update"));
  }
};

// USUWANIE WSZYSTKICH UKONCZONYCH
export const deleteCompletedItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/delete-completed`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.update"));
  }
};

// USUWANIE WSZYSTKICH PRODUKTOW Z LISTY
export const deleteAllItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/delete-all`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.api.update"));
  }
};
