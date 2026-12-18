import type { Member } from "@shared/types";
import { apiErrorMessage, type MessageKey } from "@/i18n";
import { fetchWithGroup } from "@/shared/api/api";

const JSON_HEADERS = { "Content-Type": "application/json" };

const send = async (url: string, options: RequestInit, fallbackKey: MessageKey) => {
  const response = await fetchWithGroup(url, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, fallbackKey));
  }

  return response.json();
};

// Members of the group, with which one is this device (isMe)
export const fetchMembersApi = (): Promise<Member[]> =>
  send(`/api/v1/members`, { method: "GET", headers: JSON_HEADERS }, "settings.members.errors.load");

// "This device is that member" - null unlinks it
export const setMeApi = (personId: string | null): Promise<{ personId: string | null }> =>
  send(
    `/api/v1/members/me`,
    { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ personId }) },
    "settings.members.errors.setMe",
  );
