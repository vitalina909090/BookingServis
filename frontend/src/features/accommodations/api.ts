import { useQueryClient } from "@tanstack/react-query";
import { toRequest } from "@/features/accommodations/mappers";
import {
  getGetApiAccommodationsAccommodationIdRoomTypesQueryKey,
  getGetApiAccommodationsIdQueryKey,
  getGetApiAccommodationsQueryKey,
  getGetApiListingsQueryKey,
  useDeleteApiAccommodationsAccommodationIdRoomTypesId,
  usePostApiAccommodationsAccommodationIdRoomTypes,
  usePostApiAccommodationsIdPublish,
  usePutApiAccommodationsAccommodationIdRoomTypesId,
  usePutApiAccommodationsId,
} from "@/shared/api/generated/endpoints";
import type {
  AccommodationDto,
  AccommodationRequest,
  RoomTypeRequest,
} from "@/shared/api/generated/model";

export function useSaveAccommodation(accommodation: AccommodationDto) {
  const queryClient = useQueryClient();
  const update = usePutApiAccommodationsId();

  const save = (patch: Partial<AccommodationRequest>, onSaved: () => void) =>
    update.mutate(
      { id: accommodation.id, data: toRequest(accommodation, patch) },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getGetApiAccommodationsIdQueryKey(accommodation.id),
          });
          onSaved();
        },
      },
    );

  return {
    save,
    isSaving: update.isPending,
    isError: update.isError,
    error: update.error,
  };
}

export function usePublishAccommodation(accommodationId: string) {
  const queryClient = useQueryClient();
  const publish = usePostApiAccommodationsIdPublish();

  const run = (onDone: () => void) =>
    publish.mutate(
      { id: accommodationId },
      {
        onSuccess: async () => {
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: getGetApiAccommodationsIdQueryKey(accommodationId),
            }),
            queryClient.invalidateQueries({
              queryKey: getGetApiAccommodationsQueryKey(),
            }),
            queryClient.invalidateQueries({
              queryKey: getGetApiListingsQueryKey(),
            }),
          ]);
          onDone();
        },
      },
    );

  return {
    publish: run,
    isPublishing: publish.isPending,
    error: publish.error,
  };
}

export function useRoomTypeActions(accommodationId: string) {
  const queryClient = useQueryClient();
  const create = usePostApiAccommodationsAccommodationIdRoomTypes();
  const update = usePutApiAccommodationsAccommodationIdRoomTypesId();
  const remove = useDeleteApiAccommodationsAccommodationIdRoomTypesId();

  const options = (onDone?: () => void) => ({
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey:
          getGetApiAccommodationsAccommodationIdRoomTypesQueryKey(
            accommodationId,
          ),
      });
      onDone?.();
    },
  });

  const saveRoomType = (
    id: string | null,
    data: RoomTypeRequest,
    onDone?: () => void,
  ) =>
    id
      ? update.mutate({ accommodationId, id, data }, options(onDone))
      : create.mutate({ accommodationId, data }, options(onDone));

  const deleteRoomType = (id: string) =>
    remove.mutate({ accommodationId, id }, options());

  return {
    saveRoomType,
    deleteRoomType,
    isSaving: create.isPending || update.isPending,
    error: create.error ?? update.error ?? remove.error,
  };
}