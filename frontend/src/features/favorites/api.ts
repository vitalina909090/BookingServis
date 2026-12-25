import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store";
import { apiFetch } from "@/shared/api/baseApi";
import type { SearchItemDto } from "@/shared/api/generated/model";

const FAVORITES_KEY = ["favorites"] as const;

export function useFavorites() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...FAVORITES_KEY, token],
    queryFn: () => apiFetch<SearchItemDto[]>("/api/favorites"),
    enabled: !!token,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accommodationId, saved }: { accommodationId: string; saved: boolean }) =>
      apiFetch<void>(`/api/favorites/${accommodationId}`, {
        method: saved ? "DELETE" : "PUT",
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FAVORITES_KEY }),
  });
}
