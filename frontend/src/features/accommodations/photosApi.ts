import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage, ApiError } from "@/shared/api/apiError";
import { apiFetch } from "@/shared/api/baseApi";
import { getGetApiAccommodationsIdQueryKey } from "@/shared/api/generated/endpoints";

export function usePhotoActions(accommodationId: string) {
  const queryClient = useQueryClient();
  const base = `/api/accommodations/${accommodationId}/photos`;

  const onSuccess = () =>
    queryClient.invalidateQueries({
      queryKey: getGetApiAccommodationsIdQueryKey(accommodationId),
    });

  const upload = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiFetch<unknown>(base, { method: "POST", body: form });
    },
    onSuccess,
  });

  const remove = useMutation({
    mutationFn: (photoId: string) => apiFetch<void>(`${base}/${photoId}`, { method: "DELETE" }),
    onSuccess,
  });

  const reorder = useMutation({
    mutationFn: (photoIds: string[]) =>
      apiFetch<void>(`${base}/order`, { method: "PUT", body: JSON.stringify({ photoIds }) }),
    onSuccess,
  });

  return { upload, remove, reorder };
}

export function photoErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400 || error.status === 404) return error.message;
    if (error.status === 413) return "The file is too large";
  }
  return getErrorMessage(error, "Could not complete the request");
}
