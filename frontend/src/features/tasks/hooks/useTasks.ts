import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { TaskView } from "@shared/types";
import { fetchTasksApi, fetchTasksArchiveApi } from "@/features/tasks/api/tasks";

// ZADANIA: do zrobienia + zrobione od dziś wzwyż
export const useTasksQuery = (view: TaskView) => {
  return useQuery({
    queryKey: ["tasks", "list", view],
    queryFn: () => fetchTasksApi(view),
    refetchInterval: 5000,
  });
};

// ARCHIWUM: zrobione z wcześniejszych dni, stronami (po kilka dni)
// `enabled: false` - nothing is fetched until the user asks for earlier days
// (the first fetchNextPage() loads the first page).
export const useTasksArchiveQuery = (view: TaskView) => {
  return useInfiniteQuery({
    queryKey: ["tasks", "archive", view],
    queryFn: ({ pageParam }) => fetchTasksArchiveApi(view, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: false,
  });
};
