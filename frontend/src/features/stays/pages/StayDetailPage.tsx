import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { isMultiRoom } from "@/features/accommodations/constants";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { useGetApiListingsId } from "@/shared/api/generated/endpoints";
import type { ListingDetailDto } from "@/shared/api/generated/model";
import { Amenities } from "../components/Amenities";
import { BookingCard } from "../components/BookingCard";
import { Gallery } from "../components/Gallery";
import { LocationSection } from "../components/LocationSection";
import { ReviewsSection } from "../components/ReviewsSection";
import { RoomPicker } from "../components/RoomPicker";
import { StayHeader } from "../components/StayHeader";
import { StayIntro } from "../components/StayIntro";
import { ThingsToKnow } from "../components/ThingsToKnow";

export function StayDetailPage() {
  const { id = "" } = useParams();
  const { data, isPending, isError } = useGetApiListingsId(id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  if (isPending) {
    return (
      <div className="page-container pt-6">
        <div className="h-96 animate-pulse rounded-3xl bg-surface" />
      </div>
    );
  }

  if (isError || !data) return <NotFoundPage />;

  return <StayDetail detail={data} />;
}

function StayDetail({ detail }: { detail: ListingDetailDto }) {
  const { listing, host, reviews } = detail;
  const rooms = listing.roomTypes;
  const [searchParams] = useSearchParams();
  const [roomId, setRoomId] = useState(() => {
    const guests =
      Number(searchParams.get("adults") ?? 0) +
      Number(searchParams.get("children") ?? 0);
    const fitting = rooms.filter(
      (r) =>
        r.pricePerNight != null &&
        (r.maxGuests == null || r.maxGuests >= guests),
    );
    return fitting.sort((a, b) => a.pricePerNight! - b.pricePerNight!)[0]?.id;
  });
  const room = rooms.find((r) => r.id === roomId) ?? rooms[0];

  return (
    <div className="page-container pb-24 pt-6">
      <StayHeader listing={listing} reviews={reviews} />
      <div className="mt-5">
        <Gallery photos={listing.photos.map((p) => p.url)} />
      </div>

      <div className="mt-8 flex items-start justify-between">
        <div className="w-144">
          <StayIntro listing={listing} host={host} room={room} />
          {isMultiRoom(listing.type) && (
            <RoomPicker rooms={rooms} selectedId={room?.id} onSelect={setRoomId} />
          )}
          <Amenities amenities={listing.amenities} />
        </div>
        <BookingCard listing={listing} room={room} />
      </div>

      <ReviewsSection reviews={reviews} />
      <LocationSection listing={listing} />
      <ThingsToKnow listing={listing} />
    </div>
  );
}
