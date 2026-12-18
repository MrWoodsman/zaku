import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMembersApi, setMeApi } from "@/features/members/api/members";
import { showErrorToast } from "@/shared/utils/toastHandler";
import type { Member } from "@shared/types";

// groupId is part of the key, so switching groups doesn't show the old group's members
export const membersKey = () => ["members", localStorage.getItem("groupId")];

export const useMembersQuery = () =>
  useQuery({
    queryKey: membersKey(),
    queryFn: fetchMembersApi,
    staleTime: 30_000,
  });

// The member this device is, or null (not picked yet, or "not anyone")
export const useMe = (): Member | null => {
  const { data } = useMembersQuery();
  return data?.find((member) => member.isMe) ?? null;
};

// Same key as usePlannerPersonId - after picking yourself, the planner opens on your plan
const PLANNER_PERSON_KEY = "plannerPersonId";

export const useSetMeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setMeApi,

    // Optimistic, so the card and the list switch the moment you pick
    onMutate: async (personId) => {
      await queryClient.cancelQueries({ queryKey: membersKey() });
      const previous = queryClient.getQueryData<Member[]>(membersKey());
      if (previous) {
        queryClient.setQueryData<Member[]>(
          membersKey(),
          previous.map((member) => ({ ...member, isMe: member.id === personId })),
        );
      }
      return { previous };
    },

    onSuccess: ({ personId }) => {
      if (personId) localStorage.setItem(PLANNER_PERSON_KEY, personId);
    },

    onError: (error, _personId, context) => {
      if (context?.previous) queryClient.setQueryData(membersKey(), context.previous);
      showErrorToast(error);
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: membersKey() }),
  });
};
