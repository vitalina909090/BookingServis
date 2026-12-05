import type { BaseSyntheticEvent, ReactNode } from "react";
import {
  roomTypeDraftSchema,
  roomTypeSchema,
  type RoomTypeValues,
} from "@/features/accommodations/schemas";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { FormField } from "@/shared/components/FormField";

type Props = {
  defaultValues: RoomTypeValues;
  showNameAndQuantity: boolean;
  softValidation?: boolean;
  onSubmit: (values: RoomTypeValues) => void;
  onDraftSubmit?: (values: RoomTypeValues) => void;
  actions: (api: {
    submitDraft: (e?: BaseSyntheticEvent) => void;
  }) => ReactNode;
};

export function RoomTypeForm({
  defaultValues,
  showNameAndQuantity,
  softValidation = false,
  onSubmit,
  onDraftSubmit,
  actions,
}: Props) {
  const {
    register,
    submit,
    formState: { errors },
  } = useWizardForm<RoomTypeValues>({
    schema: roomTypeSchema,
    draftSchema: roomTypeDraftSchema,
    defaultValues,
  });

  const submitDraft = submit("draft", (v) => (onDraftSubmit ?? onSubmit)(v));

  return (
    <form
      onSubmit={submit(softValidation ? "draft" : "next", onSubmit)}
      className="space-y-3"
      noValidate
    >
      {showNameAndQuantity && (
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Room type name *"
            error={errors.name?.message}
            {...register("name")}
          />
          <FormField
            label="How many rooms of this type *"
            inputMode="numeric"
            error={errors.quantity?.message}
            {...register("quantity")}
          />
        </div>
      )}

      <h2 className="pt-2 font-medium">Rooms and size</h2>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Guests"
          inputMode="numeric"
          error={errors.maxGuests?.message}
          {...register("maxGuests")}
        />
        <FormField
          label="Bedrooms (0 for a studio)"
          inputMode="numeric"
          error={errors.bedrooms?.message}
          {...register("bedrooms")}
        />
        <FormField
          label="Beds"
          inputMode="numeric"
          error={errors.beds?.message}
          {...register("beds")}
        />
        <FormField
          label="Bathrooms"
          inputMode="numeric"
          error={errors.bathrooms?.message}
          {...register("bathrooms")}
        />
        <FormField
          label="Size, m² (optional)"
          inputMode="numeric"
          error={errors.sizeSquareMeters?.message}
          {...register("sizeSquareMeters")}
        />
      </div>

      <h2 className="pt-2 font-medium">Pricing (EUR)</h2>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Price per night"
          inputMode="decimal"
          error={errors.pricePerNight?.message}
          {...register("pricePerNight")}
        />
        <FormField
          label="Cleaning fee (optional)"
          inputMode="decimal"
          error={errors.cleaningFee?.message}
          {...register("cleaningFee")}
        />
        <FormField
          label="Fri and Sat premium, % (optional)"
          inputMode="numeric"
          error={errors.weekendPremiumPercent?.message}
          {...register("weekendPremiumPercent")}
        />
        <FormField
          label="Weekly discount, % (optional)"
          inputMode="numeric"
          error={errors.weeklyDiscountPercent?.message}
          {...register("weeklyDiscountPercent")}
        />
        <FormField
          label="Monthly discount, % (optional)"
          inputMode="numeric"
          error={errors.monthlyDiscountPercent?.message}
          {...register("monthlyDiscountPercent")}
        />
      </div>
      <p className="text-sm text-gray-600">
        The suggested price and the guest total example will be added later.
      </p>

      {actions({ submitDraft })}
    </form>
  );
}
