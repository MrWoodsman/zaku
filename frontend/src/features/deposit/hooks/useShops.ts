import { useCallback } from "react";
import { fetchShopsApi, setShopStatusApi } from "@/features/deposit/api/shops";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { showErrorToast } from "@/shared/utils/toastHandler";
import { sortShops } from "@/features/deposit/sortShops";
import type { Shop, ShopStatus } from "@shared/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// groupId is part of the key, so switching groups doesn't show the old group's favorites
const shopsQueryKey = () => ["shops", localStorage.getItem("groupId")];

// The shop list is static and preferences only change through useSetShopStatusMutation
// (which updates this cache), so no polling and never stale.
export const useShopsQuery = () => {
  const { locale } = useLanguage();

  // Sorted per language on the client (the backend can't do locale-aware ordering), and re-sorted
  // when the language changes without refetching anything
  const select = useCallback((shops: Shop[]) => sortShops(shops, locale), [locale]);

  return useQuery({
    queryKey: shopsQueryKey(),
    queryFn: fetchShopsApi,
    staleTime: Infinity,
    select,
  });
};

// Favorite / hide / reset a shop. Optimistic, so the star/eye toggles react instantly.
export const useSetShopStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ shopId, status }: { shopId: number; status: ShopStatus }) =>
      setShopStatusApi(shopId, status),

    onMutate: async ({ shopId, status }) => {
      const key = shopsQueryKey();
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Shop[]>(key);

      queryClient.setQueryData<Shop[]>(key, (shops) =>
        shops?.map((shop) => (shop.id === shopId ? { ...shop, status } : shop)),
      );

      return { previous };
    },

    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(shopsQueryKey(), context.previous);
      showErrorToast(error);
    },

    // Refetch so the cache matches the backend after the optimistic update
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: shopsQueryKey() });
    },
  });
};
