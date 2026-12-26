import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store";
import { apiFetch } from "@/shared/api/baseApi";
import type { SearchItemDto } from "@/shared/api/generated/model";

export type WishlistPhoto = { id: string; url: string; sortOrder: number };

export type WishlistSummary = {
  id: string;
  name: string;
  staysCount: number;
  priceFrom: number | null;
  photos: WishlistPhoto[];
};

export type WishlistDetail = {
  id: string;
  name: string;
  stays: SearchItemDto[];
};

export type WishlistMembership = {
  id: string;
  name: string;
  contains: boolean;
};

// Every wishlist query key starts with this, so one invalidation refreshes them all.
const WISHLISTS = ["wishlists"] as const;

export function useWishlists() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...WISHLISTS, "lists", token],
    queryFn: () => apiFetch<WishlistSummary[]>("/api/wishlists"),
    enabled: !!token,
  });
}

export function useWishlist(listId: string) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...WISHLISTS, "list", listId, token],
    queryFn: () => apiFetch<WishlistDetail>(`/api/wishlists/${listId}`),
    enabled: !!token && !!listId,
  });
}

// Ids of every stay saved in any list. Drives the filled hearts.
export function useSavedStayIds() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...WISHLISTS, "saved", token],
    queryFn: () => apiFetch<string[]>("/api/wishlists/saved"),
    enabled: !!token,
  });
}

// For one stay: each of the traveler's lists and whether the stay is in it.
export function useStayMembership(accommodationId: string, enabled: boolean) {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: [...WISHLISTS, "membership", accommodationId, token],
    queryFn: () => apiFetch<WishlistMembership[]>(`/api/wishlists/for/${accommodationId}`),
    enabled: enabled && !!token,
  });
}

export function useCreateWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<WishlistSummary>("/api/wishlists", {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WISHLISTS }),
  });
}

export function useDeleteWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (listId: string) =>
      apiFetch<void>(`/api/wishlists/${listId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WISHLISTS }),
  });
}

export function useSetStayInList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      listId,
      accommodationId,
      inList,
    }: {
      listId: string;
      accommodationId: string;
      inList: boolean;
    }) =>
      apiFetch<void>(`/api/wishlists/${listId}/stays/${accommodationId}`, {
        method: inList ? "DELETE" : "PUT",
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: WISHLISTS }),
  });
}
