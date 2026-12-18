import type { Shop, ShopStatus } from "@shared/types";
import { apiErrorMessage } from "@/i18n";
import { fetchWithGroup } from "@/shared/api/api";

// Fetch all shops with this group's status (favorites first, hidden last)
export const fetchShopsApi = async (): Promise<Shop[]> => {
  const response = await fetchWithGroup(`/api/v1/shops`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.loadFailed"));
  }

  return response.json();
};

// Set this group's status for a shop (null = back to normal)
export const setShopStatusApi = async (shopId: number, status: ShopStatus) => {
  const response = await fetchWithGroup(`/api/v1/shops/${shopId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "deposit.errors.saveShop"));
  }

  return response.json();
};
