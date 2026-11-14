import type { GroupSettings } from "@shared/types";
import { apiErrorMessage } from "@/i18n";
import { fetchWithGroup } from "./api";
// Group endpoints work without an existing group, so no x-group-id header here.
export class GroupApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function postGroup(path: string, id: string): Promise<string> {
  const response = await fetch(`/api/v1/groups${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new GroupApiError(apiErrorMessage(data.message, "errors.api.unknown"), response.status);
  }
  // The backend normalizes the code (single source of truth) and returns it
  return data.id as string;
}

// Create a new group (409 if the code is taken)
export const createGroupApi = (id: string) => postGroup("", id);

// Join an existing group (404 if there is none)
export const joinGroupApi = (id: string) => postGroup("/join", id);

// Settings shared by the whole group (currency)
export const fetchGroupSettingsApi = async (): Promise<GroupSettings> => {
  const response = await fetchWithGroup("/api/v1/groups/settings", { method: "GET" });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.loadFailed"));
  }

  return response.json();
};

export const setGroupCurrencyApi = async (currency: string): Promise<GroupSettings> => {
  const response = await fetchWithGroup("/api/v1/groups/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currency }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData.message, "errors.saveFailed"));
  }

  return response.json();
};
