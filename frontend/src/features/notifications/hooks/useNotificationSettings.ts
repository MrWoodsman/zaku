import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchNotificationSettingsApi, updateNotificationSettingsApi } from "@/features/notifications/api/push";
import { showErrorToast } from "@/shared/utils/toastHandler";
import type { NotificationSettings } from "@shared/types";

// Per device, so the key doesn't depend on the group
const settingsKey = ["notificationSettings"];

export const useNotificationSettingsQuery = () =>
  useQuery({
    queryKey: settingsKey,
    queryFn: fetchNotificationSettingsApi,
    staleTime: Infinity,
  });

// Optimistic, so a switch moves the moment it's tapped and only flips back on an error
export const useUpdateNotificationSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (changes: Partial<NotificationSettings>) => updateNotificationSettingsApi(changes),

    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<NotificationSettings>(settingsKey);
      if (previous) queryClient.setQueryData<NotificationSettings>(settingsKey, { ...previous, ...changes });
      return { previous };
    },

    onError: (error, _changes, context) => {
      if (context?.previous) queryClient.setQueryData(settingsKey, context.previous);
      showErrorToast(error);
    },

    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKey, saved);
    },
  });
};
