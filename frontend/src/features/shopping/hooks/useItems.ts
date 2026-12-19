import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchAllShoppingItemsApi, fetchCompletedItems } from "@/features/shopping/api/items";

// POBIERANIE WSZYSTKICH PRZEDMIOTÓW DLA GRUPY
export const useAllShoppingItemsQuery = () => {
  return useQuery({
    queryKey: ["shoppingItems", "all"],
    queryFn: fetchAllShoppingItemsApi,
    refetchInterval: 3000,
  });
};

// POBIERANIE UKONCZONYCH PRZEDMIOTÓW GRUPY (stronami, po 50)
export const useItemsCompletedQuery = (until: string | null) => {
  return useInfiniteQuery({
    queryKey: ["shoppingItems", "completed", until],
    queryFn: ({ pageParam }) => fetchCompletedItems(pageParam, until),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    // Keep the old list on screen while another date loads
    placeholderData: keepPreviousData,
    // Forget the pages on leaving: otherwise coming back re-requests every page scrolled so far
    gcTime: 0,
  });
};
