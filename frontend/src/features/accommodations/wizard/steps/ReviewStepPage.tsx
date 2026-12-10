import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { usePublishAccommodation } from "@/features/accommodations/api";
import { getMissingSections } from "@/features/accommodations/completeness";
import { ACCOMMODATION_TYPES } from "@/features/accommodations/constants";
import { describeRoomType } from "@/features/accommodations/mappers";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { stepPath } from "@/features/accommodations/wizard/wizardSteps";
import { useGetApiAccommodationsAccommodationIdRoomTypes } from "@/shared/api/generated/endpoints";
import { FormField } from "@/shared/components/FormField";

function Section({
  title,
  editTo,
  children,
}: {
  title: string;
  editTo: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded border bg-white p-3">
      <div className="mb-1 flex items-center">
        <h2 className="font-medium">{title}</h2>
        <Link to={editTo} className="ml-auto text-sm text-blue-600">
          Edit
        </Link>
      </div>
      <div className="text-sm text-gray-700">{children}</div>
    </section>
  );
}

const time = (t: string | null | undefined) => (t ? t.slice(0, 5) : "not set");
const yesNo = (v: boolean) => (v ? "yes" : "no");

export function ReviewStepPage() {
  const step = useWizardStep("review");
  const a = step.accommodation;
  const publishing = usePublishAccommodation(a.id);
  const { data: rooms } = useGetApiAccommodationsAccommodationIdRoomTypes(a.id);
  const [registrationNumber, setRegistrationNumber] = useState(
    a.registrationNumber ?? "",
  );

  const registrationPatch = {
    registrationNumber: registrationNumber.trim() || null,
  };
  const isPublished = a.status === "Published";
  const edit = (target: string) => stepPath(a.id, target);
  const tagNames = (kind: "Surrounding" | "Highlight") =>
    a.tags
      .filter((t) => t.kind === kind)
      .map((t) => t.name)
      .join(", ") || "none";
  const typeLabel =
    ACCOMMODATION_TYPES.find((t) => t.value === a.type)?.label ?? "not chosen";
  const address = [a.street, a.building, a.city, a.postalCode, a.country]
    .filter(Boolean)
    .join(", ");
  const missing = getMissingSections(a, rooms);

  return (
    <StepForm
      {...step.status}
      isSaving={step.status.isSaving || publishing.isPublishing}
      error={step.status.error ?? publishing.error}
      onSubmit={(e) => {
        e.preventDefault();
        step.save(registrationPatch, () =>
          publishing.publish(() => step.navigate("/")),
        );
      }}
      onSaveAndExit={() => step.saveAndExit(registrationPatch)}
      nextLabel={isPublished ? "Save changes" : "Publish listing"}
      nextDisabled={missing.length > 0}
    >
      {isPublished ? (
        <p className="rounded border border-green-300 bg-green-50 p-3 text-sm">
          This listing is published.
        </p>
      ) : missing.length > 0 ? (
        <div
          role="alert"
          className="rounded border border-amber-300 bg-amber-50 p-3 text-sm"
        >
          <p className="mb-1 font-medium">
            This listing is a draft. Complete these sections before publishing:
          </p>
          <ul className="space-y-1">
            {missing.map((m) => (
              <li key={m.step}>
                <Link to={edit(m.step)} className="text-blue-600">
                  {m.title}
                </Link>
                <span className="text-gray-700">: {m.problems.join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="rounded border border-green-300 bg-green-50 p-3 text-sm">
          All required sections are filled in.
        </p>
      )}

      <Section title="Property type" editTo={edit("type")}>
        {typeLabel}
      </Section>
      <Section title="Location" editTo={edit("address")}>
        {address || "not filled in"}
        <p>Around: {tagNames("Surrounding")}</p>
      </Section>
      <Section title="Room types" editTo={edit("rooms")}>
        {rooms?.length
          ? rooms.map((r) => (
              <p key={r.id}>
                {r.name}: {describeRoomType(r)}
              </p>
            ))
          : "none added"}
      </Section>
      <Section title="Amenities" editTo={edit("amenities")}>
        {a.amenities.map((x) => x.name).join(", ") || "none selected"}
      </Section>
      <Section title="Title and description" editTo={edit("description")}>
        <p className="font-medium">{a.title ?? "No title"}</p>
        <p>{a.description ?? "No description"}</p>
        <p>Highlights: {tagNames("Highlight")}</p>
      </Section>
      <Section title="House rules" editTo={edit("rules")}>
        <p>
          Check-in from {time(a.checkInFrom)}, checkout until{" "}
          {time(a.checkOutUntil)}, quiet hours from {time(a.quietHoursFrom)}
        </p>
        <p>
          Pets: {yesNo(a.petsAllowed)}, smoking: {yesNo(a.smokingAllowed)},
          events: {yesNo(a.eventsAllowed)}
        </p>
      </Section>
      <Section title="Booking" editTo={edit("booking")}>
        <p>
          Booking:{" "}
          {a.instantBook == null
            ? "not chosen"
            : a.instantBook
              ? "instant book"
              : "approve every request"}
        </p>
        <p>
          Nights: {a.minNights ?? "?"} to {a.maxNights ?? "?"}. Cancellation:{" "}
          {a.cancellationPolicy ?? "not chosen"}
        </p>
      </Section>

      <FormField
        label="Local registration number (optional)"
        name="registrationNumber"
        maxLength={100}
        value={registrationNumber}
        onChange={(e) => setRegistrationNumber(e.target.value)}
      />
    </StepForm>
  );
}
