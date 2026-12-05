import { z } from "zod";

const text = (label: string, max: number, strict: boolean) => {
  const base = z.string().trim();
  return (strict ? base.min(1, `${label} is required`) : base).max(
    max,
    `${label} is too long (max ${max} characters)`,
  );
};

const choice = (message: string, strict: boolean) =>
  strict ? z.string().min(1, message) : z.string();

const wholeNumber = (
  label: string,
  min: number,
  max: number,
  required = false,
) =>
  z.string().trim().superRefine((v, ctx) => {
    if (v === "") {
      if (required) ctx.addIssue({ code: "custom", message: `${label} is required` });
      return;
    }
    if (!/^\d+$/.test(v) || Number(v) < min || Number(v) > max) {
      ctx.addIssue({
        code: "custom",
        message: `${label} must be a whole number from ${min} to ${max}`,
      });
    }
  });

const money = (label: string, min: number, max: number, required = false) =>
  z.string().trim().superRefine((v, ctx) => {
    if (v === "") {
      if (required) ctx.addIssue({ code: "custom", message: `${label} is required` });
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(v) || Number(v) < min || Number(v) > max) {
      ctx.addIssue({
        code: "custom",
        message: `${label} must be an amount from ${min} to ${max}`,
      });
    }
  });

const makeAddressSchema = (strict: boolean) =>
  z.object({
    country: text("Country", 100, strict),
    city: text("City", 100, strict),
    street: text("Street", 200, strict),
    building: text("Building", 100, false),
    postalCode: text("Postal code", 20, strict),
  });
export const addressSchema = makeAddressSchema(true);
export const addressDraftSchema = makeAddressSchema(false);

const makeDescriptionSchema = (strict: boolean) =>
  z.object({
    title: text("Title", 50, strict),
    description: text("Description", 600, strict),
  });
export const descriptionSchema = makeDescriptionSchema(true);
export const descriptionDraftSchema = makeDescriptionSchema(false);

const makeRulesSchema = (strict: boolean) =>
  z.object({
    checkInFrom: choice("Choose check-in time", strict),
    checkOutUntil: choice("Choose checkout time", strict),
    quietHoursFrom: choice("Choose quiet hours", strict),
    petsAllowed: z.boolean(),
    smokingAllowed: z.boolean(),
    eventsAllowed: z.boolean(),
    additionalRules: text("Additional rules", 1000, false),
    checkInMethod: choice("Choose how guests get in", strict),
    checkInInstructions: text("Check-in instructions", 1000, false),
  });
export const rulesSchema = makeRulesSchema(true);
export const rulesDraftSchema = makeRulesSchema(false);

const makeBookingSchema = (strict: boolean) =>
  z
    .object({
      instantBook: choice("Choose how guests book", strict),
      minNights: wholeNumber("Minimum nights", 1, 365, strict),
      maxNights: wholeNumber("Maximum nights", 1, 365, strict),
      advanceNoticeDays: wholeNumber("Advance notice", 0, 365, strict),
      cancellationPolicy: choice("Choose a cancellation policy", strict),
    })
    .refine(
      (v) =>
        v.minNights === "" ||
        v.maxNights === "" ||
        Number(v.minNights) <= Number(v.maxNights),
      {
        message: "Minimum nights can't be more than maximum nights",
        path: ["maxNights"],
      },
    );
export const bookingSchema = makeBookingSchema(true);
export const bookingDraftSchema = makeBookingSchema(false);

const makeRoomTypeSchema = (strict: boolean) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, "Enter a room type name")
      .max(100, "Name is too long (max 100 characters)"),
    quantity: z
      .string()
      .trim()
      .refine(
        (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 1000,
        "Quantity must be a whole number from 1 to 1000",
      ),
    maxGuests: wholeNumber("Guests", 1, 50, strict),
    bedrooms: wholeNumber("Bedrooms", 0, 50, strict),
    beds: wholeNumber("Beds", 0, 100, strict),
    bathrooms: wholeNumber("Bathrooms", 0, 50, strict),
    sizeSquareMeters: wholeNumber("Size", 1, 100000),
    pricePerNight: money("Price", 0.01, 100000, strict),
    cleaningFee: money("Cleaning fee", 0, 100000),
    weekendPremiumPercent: wholeNumber("Weekend premium", 0, 100),
    weeklyDiscountPercent: wholeNumber("Weekly discount", 0, 100),
    monthlyDiscountPercent: wholeNumber("Monthly discount", 0, 100),
  });
export const roomTypeSchema = makeRoomTypeSchema(true);
export const roomTypeDraftSchema = makeRoomTypeSchema(false);

export type AddressValues = z.infer<typeof addressSchema>;
export type DescriptionValues = z.infer<typeof descriptionSchema>;
export type RulesValues = z.infer<typeof rulesSchema>;
export type BookingValues = z.infer<typeof bookingSchema>;
export type RoomTypeValues = z.infer<typeof roomTypeSchema>;