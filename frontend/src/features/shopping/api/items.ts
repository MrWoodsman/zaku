import type { AggregateShoppingItem, HistoryItem } from "@shared/types";
import { fetchWithGroup } from "@/shared/api/api";
import { apiErrorMessage, tNow } from "@/i18n";

// POBIERANIE UKONCZONYCH PRZEDMIOTÓW (stronami)
export interface CompletedItemsPage {
  items: HistoryItem[];
  nextCursor: string | null;
  oldestDay?: string | null; // yyyy-MM-dd of the first purchase ever, only on the first page
}

export const fetchCompletedItems = async (
  cursor?: string | null,
  until?: string | null, // yyyy-MM-dd: start at this day and go back
): Promise<CompletedItemsPage> => {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  if (until) params.set("until", until);
  const response = await fetchWithGroup(`/api/v1/items/completed?${params}`);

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
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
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
    throw new Error(apiErrorMessage(errorData, "errors.api.updateStatus"));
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
    throw new Error(apiErrorMessage(errorData, "errors.api.addItem"));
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
    throw new Error(apiErrorMessage(errorData, "errors.api.deleteItem"));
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
    throw new Error(apiErrorMessage(errorData, "errors.saveFailed"));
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
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
  }
};

// ODZNACZNEIE WSZYSTKICH PRODUKTOW
export const resetAllItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/reset-all`, {
    method: "PUT",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
  }
};

// USUWANIE WSZYSTKICH UKONCZONYCH
export const deleteCompletedItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/delete-completed`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
  }
};

// USUWANIE WSZYSTKICH PRODUKTOW Z LISTY
export const deleteAllItemsApi = async (listID: string) => {
  const res = await fetchWithGroup(`/api/v1/lists/${listID}/items/delete-all`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
  }
};
