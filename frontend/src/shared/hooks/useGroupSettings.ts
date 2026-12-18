import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchGroupSettingsApi, setGroupCurrencyApi } from "@/shared/api/groups";
import { DEFAULT_CURRENCY, type CurrencyCode } from "@/shared/config/currencies";
import { showErrorToast } from "@/shared/utils/toastHandler";
import type { GroupSettings } from "@shared/types";

// groupId is part of the key, so switching groups doesn't show the old group's settings
const settingsKey = () => ["groupSettings", localStorage.getItem("groupId")];

// Settings shared by the whole group. A phone picks up another phone's change when the app
// regains focus or after a minute, so no polling.
export const useGroupSettingsQuery = () =>
  useQuery({
    queryKey: settingsKey(),
    queryFn: fetchGroupSettingsApi,
    staleTime: 60_000,
  });

// The group's currency; Polish zloty until the settings have loaded
export const useCurrency = (): string => {
  const { data } = useGroupSettingsQuery();
  return data?.currency ?? DEFAULT_CURRENCY;
};

// Optimistic, so the amounts change the moment a currency is picked
export const useSetCurrencyMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (currency: CurrencyCode) => setGroupCurrencyApi(currency),

    onMutate: async (currency) => {
      await queryClient.cancelQueries({ queryKey: settingsKey() });
      const previous = queryClient.getQueryData<GroupSettings>(settingsKey());
      queryClient.setQueryData<GroupSettings>(settingsKey(), { currency });
      return { previous };
    },

    onError: (error, _currency, context) => {
      if (context?.previous) queryClient.setQueryData(settingsKey(), context.previous);
      showErrorToast(error);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: settingsKey() });
    },
  });
};
