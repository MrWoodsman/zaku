import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import type { Task, TasksArchivePage, UpdateTaskPayload } from "@shared/types";
import { addTaskApi, deleteTaskApi, toggleTaskApi, updateTaskApi } from "@/features/tasks/api/tasks";
import { showErrorToast } from "@/shared/utils/toastHandler";
import { useMe } from "@/features/members/hooks/useMembers";

// ZMIANA STANU ZADANIA
export const useToggleTaskMutation = () => {
  const queryClient = useQueryClient();
  const me = useMe();

  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      toggleTaskApi(id, completed),

    // Optimistic: the tick shows at once in both the list and the loaded archive pages
    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueriesData({ queryKey: ["tasks"] });

      const completedAt = completed ? new Date().toISOString() : null;
      const completedBy = completed ? (me?.id ?? null) : null;
      const patch = (task: Task): Task =>
        task.id === id ? { ...task, completedAt, completedBy } : task;

      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks", "list"] }, (old) =>
        old?.map(patch),
      );
      queryClient.setQueriesData<InfiniteData<TasksArchivePage>>(
        { queryKey: ["tasks", "archive"] },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({ ...page, tasks: page.tasks.map(patch) })),
          },
      );

      return { previous };
    },

    onError: (err, _vars, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      showErrorToast(err);
    },

    // The server decides which endpoint a task belongs to now (list vs archive), so re-sync
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
};

// DODAWANIE ZADANIA
export const useAddTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addTaskApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
    onError: showErrorToast,
  });
};

// EDYCJA ZADANIA
export const useUpdateTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      updateTaskApi(id, payload),

    onSuccess: (updated) => {
      // The archive query is not refetched on its own, so patch the loaded pages
      queryClient.setQueriesData<InfiniteData<TasksArchivePage>>(
        { queryKey: ["tasks", "archive"] },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              tasks: page.tasks.map((task) => (task.id === updated.id ? updated : task)),
            })),
          },
      );
      queryClient.invalidateQueries({ queryKey: ["tasks", "list"] });
    },
    onError: showErrorToast,
  });
};

// USUWANIE ZADANIA
export const useDeleteTaskMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTaskApi,

    onSuccess: (_data, id) => {
      // Drop it from the loaded archive pages too (that query is not refetched on its own)
      queryClient.setQueriesData<InfiniteData<TasksArchivePage>>(
        { queryKey: ["tasks", "archive"] },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              tasks: page.tasks.filter((task) => task.id !== id),
            })),
          },
      );
      queryClient.invalidateQueries({ queryKey: ["tasks", "list"] });
    },
    onError: showErrorToast,
  });
};
