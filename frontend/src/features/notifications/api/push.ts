import { fetchWithGroup } from "@/shared/api/api";
import { tNow } from "@/i18n";
import type { NotificationSettings } from "@shared/types";

export const fetchVapidPublicKeyApi = async (): Promise<string> => {
  const response = await fetchWithGroup("/api/v1/push/vapid-public-key");
  if (!response.ok) throw new Error(tNow("errors.api.vapid"));

  const { publicKey } = await response.json();
  return publicKey;
};

export const subscribeToPushApi = async (deviceId: string, subscription: PushSubscription) => {
  const response = await fetchWithGroup("/api/v1/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId, subscription: subscription.toJSON() }),
  });

  if (!response.ok) throw new Error(tNow("errors.api.subscribe"));

  return response.json();
};

export const unsubscribeFromPushApi = async (deviceId: string) => {
  const response = await fetchWithGroup("/api/v1/push/subscribe", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId }),
  });

  if (!response.ok) throw new Error(tNow("errors.api.unsubscribe"));

  return response.json();
};

export const fetchNotificationSettingsApi = async (): Promise<NotificationSettings> => {
  const response = await fetchWithGroup("/api/v1/push/settings");
  if (!response.ok) throw new Error(tNow("errors.api.notificationSettings"));

  return response.json();
};

export const updateNotificationSettingsApi = async (
  changes: Partial<NotificationSettings>,
): Promise<NotificationSettings> => {
  const response = await fetchWithGroup("/api/v1/push/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });

  if (!response.ok) throw new Error(tNow("errors.api.saveNotificationSettings"));

  return response.json();
};
