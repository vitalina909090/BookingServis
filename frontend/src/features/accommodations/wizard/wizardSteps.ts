export const WIZARD_STEPS = [
  { path: "address", title: "Address" },
  { path: "rooms", title: "Rooms" },
  { path: "amenities", title: "Amenities" },
  { path: "photos", title: "Photos" },
  { path: "description", title: "Title and description" },
  { path: "rules", title: "House rules" },
  { path: "booking", title: "Booking settings" },
  { path: "review", title: "Review" },
] as const;

export function getStepNav(path: string) {
  const i = WIZARD_STEPS.findIndex((s) => s.path === path);
  return {
    prev: WIZARD_STEPS[i - 1]?.path ?? null,
    next: WIZARD_STEPS[i + 1]?.path ?? null,
  };
}

export type WizardStepPath = (typeof WIZARD_STEPS)[number]["path"];

export const LIST_PATH = "/owner/accommodations";
export const NEW_PATH = `${LIST_PATH}/new`;

export const stepPath = (accommodationId: string, step: string) =>
  `${LIST_PATH}/${accommodationId}/${step}`;